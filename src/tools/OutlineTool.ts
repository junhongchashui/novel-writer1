import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, PermissionResult, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import i18n from '../i18n';

interface OutlineOutput {
  action: string;
  success: boolean;
  detail: string;
  entityId?: number;
}

const outlineSchema = z.object({
  action: z
    .enum(['create_volume', 'create_chapter', 'rename', 'delete', 'reorder', 'set_synopsis'])
    .describe(
      '操作类型：create_volume 新建卷，create_chapter 新建章节，rename 重命名，delete 删除，reorder 调整顺序，set_synopsis 设置章节剧情概要'
    ),
  volumeId: z
    .number()
    .int()
    .positive()
    .optional()
    .describe(
      '卷 ID。create_chapter 时指定目标卷；未指定时将使用当前选中卷或第一卷；rename/delete 卷时需要指定'
    ),
  chapterId: z
    .number()
    .int()
    .positive()
    .optional()
    .describe('章节 ID，重命名/删除章节时使用'),
  title: z.string().optional().describe('新建时的标题或重命名时的目标标题'),
  synopsis: z.string().optional().describe('章节剧情概要，仅 set_synopsis 操作时使用'),
  sortOrder: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe('新的排序位置（从 0 开始），仅 reorder 操作时使用'),
});

export const OutlineTool = buildTool<z.infer<typeof outlineSchema>, OutlineOutput>({
  name: 'outline',
  aliases: ['set_outline', '目录'],
  inputSchema: outlineSchema,
  description: () => i18n.t('tools.outlineDesc'),
  isReadOnly: () => false,

  async checkPermissions(
    input: z.infer<typeof outlineSchema>,
    context: AgentContext
  ): Promise<PermissionResult> {
    if (input.action === 'set_synopsis') {
      return { behavior: 'allow' };
    }
    if (context.mode === 'plan' || context.mode === 'sop') {
      return {
        behavior: 'deny',
        message: i18n.t('tools.planModeNoModifyOutline', { mode: context.mode }),
      };
    }
    return { behavior: 'allow' };
  },

  async call(
    input: z.infer<typeof outlineSchema>,
    context: AgentContext
  ): Promise<ToolResult<OutlineOutput>> {
    try {
      const { action, volumeId, chapterId, title, synopsis, sortOrder } = input;

      switch (action) {
        case 'create_volume': {
          if (!title) {
            return {
              data: {
                action,
                success: false,
                detail: i18n.t('tools.outlineVolumeTitleRequired'),
              },
              error: i18n.t('tools.outlineVolumeTitleMissing'),
            };
          }

          const volume = await window.electronAPI.volume.create(
            context.projectId,
            title
          );

          return {
            data: {
              action,
              success: true,
              detail: i18n.t('tools.outlineVolumeCreated', { title }),
              entityId: volume.id,
            },
          };
        }

        case 'create_chapter': {
          if (!title) {
            return {
              data: {
                action,
                success: false,
                detail: i18n.t('tools.outlineChapterTitleRequired'),
              },
              error: i18n.t('tools.outlineChapterTitleMissing'),
            };
          }

          // 优先使用显式指定的 volumeId
          let targetVolumeId = volumeId;

          // 未指定 volumeId 时，使用智能默认而非自动创建"第一卷"
          if (!targetVolumeId) {
            const volumes = await window.electronAPI.volume.listByProject(
              context.projectId
            );

            if (volumes.length === 0) {
              return {
                data: {
                  action,
                  success: false,
                  detail: i18n.t('tools.outlineNoVolumes'),
                },
                error: i18n.t('tools.outlineNoVolumesShort'),
              };
            }

            // 优先使用当前选中章节所在卷，否则使用 sort_order 最小的卷
            const sortedVolumes = [...volumes].sort(
              (a, b) => a.sort_order - b.sort_order
            );
            const defaultVolume =
              context.currentVolumeId != null
                ? sortedVolumes.find((v) => v.id === context.currentVolumeId) ??
                  sortedVolumes[0]
                : sortedVolumes[0];
            targetVolumeId = defaultVolume.id;

            const chapter = await window.electronAPI.chapter.create(
              targetVolumeId,
              title
            );

            return {
              data: {
                action,
                success: true,
                detail: i18n.t('tools.outlineChapterCreatedDefault', { volumeTitle: defaultVolume.title, volumeId: targetVolumeId, title }),
                entityId: chapter.id,
              },
            };
          }

          const chapter = await window.electronAPI.chapter.create(
            targetVolumeId,
            title
          );

          return {
            data: {
              action,
              success: true,
              detail: i18n.t('tools.outlineChapterCreated', { volumeId: targetVolumeId, title }),
              entityId: chapter.id,
            },
          };
        }

        case 'rename': {
          if (!title) {
            return {
              data: {
                action,
                success: false,
                detail: i18n.t('tools.outlineRenameTitleRequired'),
              },
              error: i18n.t('tools.outlineRenameTitleMissing'),
            };
          }

          if (chapterId) {
            await window.electronAPI.chapter.update(chapterId, { title });
            return {
              data: {
                action,
                success: true,
                detail: i18n.t('tools.outlineChapterRenamed', { title }),
                entityId: chapterId,
              },
            };
          }

          if (volumeId) {
            await window.electronAPI.volume.rename(volumeId, title);
            return {
              data: {
                action,
                success: true,
                detail: i18n.t('tools.outlineVolumeRenamed', { title }),
                entityId: volumeId,
              },
            };
          }

          return {
            data: {
              action,
              success: false,
              detail: i18n.t('tools.outlineRenameTargetMissing'),
            },
            error: i18n.t('tools.outlineRenameTargetIdMissing'),
          };
        }

        case 'delete': {
          if (chapterId) {
            await window.electronAPI.chapter.delete(chapterId);
            return {
              data: {
                action,
                success: true,
                detail: i18n.t('tools.outlineChapterDeleted'),
                entityId: chapterId,
              },
            };
          }

          if (volumeId) {
            await window.electronAPI.volume.delete(volumeId);
            return {
              data: {
                action,
                success: true,
                detail: i18n.t('tools.outlineVolumeDeleted'),
                entityId: volumeId,
              },
            };
          }

          return {
            data: {
              action,
              success: false,
              detail: i18n.t('tools.outlineDeleteTargetMissing'),
            },
            error: i18n.t('tools.outlineDeleteTargetIdMissing'),
          };
        }

        case 'reorder': {
          if (!chapterId) {
            return {
              data: {
                action,
              success: false,
              detail: i18n.t('tools.outlineReorderChapterIdRequired'),
            },
            error: i18n.t('tools.outlineChapterIdMissing'),
            };
          }

          if (sortOrder === undefined) {
            return {
              data: {
                action,
                success: false,
                detail: i18n.t('tools.outlineReorderSortOrderRequired'),
              },
              error: i18n.t('tools.outlineSortOrderMissing'),
            };
          }

          // 获取同卷所有章节，计算完整重排数组
          const allChapters = await window.electronAPI.chapter.listByProject(
            context.projectId
          );
          const targetCh = allChapters.find((ch) => ch.id === chapterId);
          if (!targetCh) {
            return {
              data: {
                action,
                success: false,
                detail: i18n.t('tools.chapterNotFound', { id: chapterId }),
              },
              error: i18n.t('tools.outlineChapterNotExist'),
            };
          }

          const siblings = allChapters
            .filter((ch) => ch.volume_id === targetCh.volume_id && ch.id !== chapterId)
            .sort((a, b) => a.sort_order - b.sort_order);

          // 将目标章节插入到指定位置
          const clampedPos = Math.max(0, Math.min(sortOrder, siblings.length));
          const reordered = [
            ...siblings.slice(0, clampedPos),
            targetCh,
            ...siblings.slice(clampedPos),
          ];

          await window.electronAPI.chapter.reorder(
            reordered.map((ch, i) => ({ id: ch.id, sort_order: i }))
          );

          return {
            data: {
              action,
              success: true,
              detail: i18n.t('tools.outlineReorderSuccess'),
              entityId: chapterId,
            },
          };
        }

        case 'set_synopsis': {
          if (!chapterId) {
            return {
              data: {
                action,
              success: false,
              detail: i18n.t('tools.outlineSynopsisChapterIdRequired'),
            },
            error: i18n.t('tools.outlineChapterIdMissing'),
            };
          }

          await window.electronAPI.chapter.update(chapterId, {
            synopsis: synopsis ?? '',
          });

          return {
            data: {
              action,
              success: true,
              detail: synopsis ? i18n.t('tools.outlineSynopsisUpdated') : i18n.t('tools.outlineSynopsisCleared'),
              entityId: chapterId,
            },
          };
        }

        default:
          return {
            data: {
              action,
              success: false,
              detail: i18n.t('tools.outlineUnsupportedAction', { action }),
            },
            error: i18n.t('tools.outlineUnknownAction', { action }),
          };
      }
    } catch (err) {
      return {
        data: {
          action: input.action,
          success: false,
          detail: errorMessage(err),
        },
        error: errorMessage(err),
      };
    }
  },
});
