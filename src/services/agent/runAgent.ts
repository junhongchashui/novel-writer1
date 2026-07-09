import type { AgentContext, ToolRegistry } from '../../types/tool';
import type { Message, ToolCall, Thought } from '../../types/message';
import type { WritingPreferences } from '../../types/global';
import { QueryEngine } from './QueryEngine';
import { cancelApproval } from './approvalManager';
import { useChatStore } from '../../stores/chatStore';
import { useEditorStore } from '../../stores/editorStore';
import { useProjectStore } from '../../stores/projectStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useFingerprintStore } from '../../stores/fingerprintStore';
import i18n from '../../i18n';

/**
 * 将 settingsStore 中的偏好字段映射为 WritingPreferences（供 system prompt 使用）。
 * settingsStore 使用中文枚举，WritingPreferences 使用英文枚举，此处做转换。
 */
function buildWritingPreferences(): WritingPreferences {
  const s = useSettingsStore.getState();
  const customParts: string[] = [];
  if (s.extraInstructions) {
    customParts.push(s.extraInstructions);
  }
  if (s.writingHabits.length > 0) {
    customParts.push(`${i18n.t('settings.writingHabits')}: ${s.writingHabits.join('、')}`);
  }

  return {
    style: s.stylePreference,
    person: s.personPreference === '第一人称' ? 'first' : 'third',
    tone: '',
    genre: '',
    target_audience: '',
    chapter_length: '',
    custom_instructions: customParts.join('\n'),
  };
}

/**
 * 获取当前激活供应商的默认模型，未配置则回退到 DEFAULT_MODEL。
 */
function getActiveModel(): string {
  const s = useSettingsStore.getState();
  if (!s.activeProviderId) return '';
  const provider = s.providers.find((p) => p.id === s.activeProviderId);
  return provider?.defaultModel || '';
}

function getActiveContextWindow(): number {
  const s = useSettingsStore.getState();
  if (!s.activeProviderId) return 0;
  const provider = s.providers.find((p) => p.id === s.activeProviderId);
  return provider?.contextWindow ?? 0;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export async function runAgent(
  userMessage: string,
  context: AgentContext,
  toolRegistry: ToolRegistry
): Promise<void> {
  useChatStore.getState().clearError();
  // 保存用户输入，便于失败/中止后重试
  useChatStore.getState().setLastUserInput(userMessage);

  const abortController = context.abortController;
  useChatStore.setState({
    isLoading: true,
    isStreaming: true,
    streamingText: '',
    abortController,
  });

  const activeFingerprint = useFingerprintStore.getState().activeFingerprint;
  const fingerprint = activeFingerprint?.fingerprint ?? null;

  const engine = new QueryEngine(toolRegistry, {
    preferences: buildWritingPreferences(),
    ...(getActiveModel() ? { model: getActiveModel() } : {}),
    ...(getActiveContextWindow() > 0 ? { userContextWindow: getActiveContextWindow() } : {}),
    fingerprint,
  });

  const userMsg: Message = {
    id: generateId(),
    role: 'user',
    content: userMessage,
    timestamp: Date.now(),
  };

  useChatStore.getState().addMessage(userMsg);

  const assistantMsg: Message = {
    id: generateId(),
    role: 'assistant',
    content: '',
    timestamp: Date.now(),
    toolCalls: [],
  };

  let accumulatedText = '';
  let hasAddedAssistant = false;

  // 将工具调用前累积的思考文本保存为 thought，穿插在工具调用之间
  const flushThought = (): void => {
    const text = accumulatedText.trim();
    if (!text) return;

    const thought: Thought = {
      id: generateId(),
      text: accumulatedText,
      timestamp: Date.now(),
    };

    const state = useChatStore.getState();
    const messages = state.messages;
    const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;

    if (hasAddedAssistant && lastMsg?.role === 'assistant') {
      const updatedMsg: Message = {
        ...lastMsg,
        thoughts: [...(lastMsg.thoughts ?? []), thought],
      };
      useChatStore.setState({
        messages: [...messages.slice(0, -1), updatedMsg],
      });
    }

    accumulatedText = '';
    useChatStore.getState().setStreamingText('');
  };

  // 将已累积的流式文本落盘为 assistant 消息的 content（用于中止/异常/done 时保留输出）
  const flushPartialText = (suffix?: string) => {
    const finalText = accumulatedText + (suffix ?? '');
    if (!finalText.trim()) return;
    const state = useChatStore.getState();
    const messages = state.messages;
    const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;
    if (hasAddedAssistant && lastMsg?.role === 'assistant') {
      const updatedMsg: Message = {
        ...lastMsg,
        content: finalText,
      };
      useChatStore.setState({
        messages: [...messages.slice(0, -1), updatedMsg],
      });
    } else {
      useChatStore.getState().addMessage({
        ...assistantMsg,
        content: finalText,
      });
      hasAddedAssistant = true;
    }
    useChatStore.getState().requestPersist();
  };

  try {
    // 传入较多历史，由 token 预算机制自适应截取
    const recentHistory = useChatStore.getState().messages.slice(-100);
    for await (const event of engine.query(userMessage, context, recentHistory)) {
      if (abortController.signal.aborted) {
        break;
      }

      switch (event.type) {
        case 'text_delta': {
          const delta = event.data as string;
          accumulatedText += delta;
          useChatStore.getState().appendStreamText(delta);

          if (!hasAddedAssistant) {
            useChatStore.getState().addMessage(assistantMsg);
            hasAddedAssistant = true;
          }
          break;
        }

        case 'tool_call': {
          const tc = event.data as ToolCall;

          // 工具调用前先保存思考文本，使思考过程自然穿插在工具调用之间
          flushThought();

          if (!hasAddedAssistant) {
            assistantMsg.toolCalls = [];
            useChatStore.getState().addMessage(assistantMsg);
            hasAddedAssistant = true;
          }

          const state = useChatStore.getState();
          const messages = state.messages;
          const lastMsg = messages[messages.length - 1];
          if (lastMsg && lastMsg.role === 'assistant') {
            const updatedMsg: Message = {
              ...lastMsg,
              content: '',
              toolCalls: [
                ...(lastMsg.toolCalls ?? []),
                { ...tc, status: 'running' as const, timestamp: Date.now() },
              ],
            };
            useChatStore.setState({
              messages: [
                ...messages.slice(0, -1),
                updatedMsg,
              ],
            });
          }
          break;
        }

        case 'tool_result': {
          const tc = event.data as ToolCall;
          const state = useChatStore.getState();
          const messages = state.messages;

          for (let i = messages.length - 1; i >= 0; i--) {
            const msg = messages[i];
            if (msg.role === 'assistant' && msg.toolCalls) {
              const updatedToolCalls = msg.toolCalls.map((existingTc: ToolCall) =>
                existingTc.id === tc.id
                  ? {
                      ...existingTc,
                      status: tc.status,
                      result: tc.result,
                    }
                  : existingTc
              );

              const updatedMsg: Message = {
                ...msg,
                toolCalls: updatedToolCalls,
              };

              useChatStore.setState({
                messages: [
                  ...messages.slice(0, i),
                  updatedMsg,
                  ...messages.slice(i + 1),
                ],
              });
              break;
            }
          }

          // 工具回调使用主名称（与 buildTool({ name }) 一致），不要用别名判断
          // write / edit 修改正文后，需要刷新章节列表并同步编辑器
          if (
            (tc.name === 'write' || tc.name === 'edit') &&
            tc.status === 'done'
          ) {
            const args = tc.arguments as { chapterId?: number };
            const projectState = useProjectStore.getState();
            const editor = useEditorStore.getState();
            const currentChapterId = projectState.currentChapterId;

            // 先刷新章节列表（更新字数等）
            await projectState.loadChapters();

            if (args.chapterId != null) {
              const updated = useProjectStore
                .getState()
                .chapters.find((ch) => ch.id === args.chapterId);
              if (updated) {
                // 若 AI 修改的不是当前章节，切换前先保存当前编辑器未保存的内容
                if (
                  currentChapterId !== null &&
                  currentChapterId !== args.chapterId &&
                  editor.isDirty
                ) {
                  try {
                    await window.electronAPI.chapter.update(currentChapterId, {
                      content: editor.editorContent,
                    });
                    editor.markSaved();
                  } catch (err) {
                    console.error('runAgent: 保存当前章节失败:', err);
                  }
                }

                // 切换到 AI 修改的章节，使编辑器显示该章节内容
                useProjectStore.getState().selectChapter(args.chapterId);

                // setExternalContent 会触发 EditorPanel 中的 useEffect 同步到 TipTap
                // 即使 currentChapterId 未变化，也需要通过此机制强制同步新内容
                editor.setExternalContent(updated.content || '');
                editor.pushHistory(updated.content || '');
                editor.markDirty();
              }
            }
          }

          // outline 修改目录结构后，刷新卷和章节列表
          // 必须同时刷新 volumes，否则新建卷/自动创建默认卷时左侧目录不显示
          if (tc.name === 'outline' && tc.status === 'done') {
            await useProjectStore.getState().loadVolumes();
            await useProjectStore.getState().loadChapters();
          }
          break;
        }

        case 'done': {
          const data = event.data as {
            finishReason?: string;
            usage?: { inputTokens: number; outputTokens: number };
          };

          // 工具调用后的剩余文本作为最终回复 content（而非丢弃）
          // 这修复了"AI 思考内容/最终回复展示不完整"的问题
          flushPartialText();

          const state = useChatStore.getState();
          const messages = state.messages;
          const lastMsg = messages.length > 0
            ? messages[messages.length - 1]
            : null;

          const hasToolCalls =
            lastMsg?.role === 'assistant' &&
            lastMsg.toolCalls &&
            lastMsg.toolCalls.length > 0;

          if (!hasToolCalls && !hasAddedAssistant) {
            const finalAssistantMsg: Message = {
              ...assistantMsg,
              content: accumulatedText,
            };
            useChatStore.getState().addMessage(finalAssistantMsg);
          }
          // 最终消息定型后持久化
          useChatStore.getState().requestPersist();

          break;
        }

        case 'compact': {
          const data = event.data as { before: number; after: number };
          const systemMsg: Message = {
            id: generateId(),
            role: 'system',
            content: i18n.t('chat.historyCompacted', { before: data.before, after: data.after }),
            timestamp: Date.now(),
          };
          useChatStore.getState().addMessage(systemMsg);
          break;
        }

        case 'error': {
          const data = event.data as { message: string; code?: string };
          // 用户主动中止：保留已生成的部分文本，不作为错误展示
          if (data.code === 'ABORTED') {
            cancelApproval();
            flushPartialText('\n\n_(cancelled)_');
            return;
          }
          // 超时/网络等可重试错误：保留部分文本，并提示错误
          cancelApproval();
          flushPartialText();
          useChatStore.getState().setError(data.message);
          return;
        }
      }
    }

    if (abortController.signal.aborted) {
      // 用户中止：保留部分文本，不弹错误提示
      cancelApproval();
      flushPartialText('\n\n_(已取消)_');
    }
  } catch (err: unknown) {
    cancelApproval();
    const errorMessage =
      err instanceof Error ? err.message : String(err);
    // 保留部分输出
    flushPartialText();
    useChatStore.getState().setError(errorMessage);
  } finally {
    useChatStore.setState({
      isLoading: false,
      isStreaming: false,
      streamingText: '',
    });
  }
}
