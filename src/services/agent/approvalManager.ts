import { useChatStore } from '../../stores/chatStore';
import i18n from '../../i18n';

export interface ApprovalRequest {
  id: string;
  type: 'plan' | 'audit';
  title: string;
  summary: string;
  details?: string;
  chapterId?: number;
  issues?: string[];
  score?: number;
  createdAt: number;
}

export interface ApprovalDecision {
  approved: boolean;
  feedback?: string;
}

const APPROVAL_TIMEOUT_MS = 10 * 60 * 1000;

let pendingRequest: ApprovalRequest | null = null;
let resolver: ((decision: ApprovalDecision) => void) | null = null;
let timeoutId: ReturnType<typeof setTimeout> | null = null;
let abortCleanup: (() => void) | null = null;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function clearTimers(): void {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  if (abortCleanup) {
    abortCleanup();
    abortCleanup = null;
  }
}

function resetState(): void {
  resolver = null;
  pendingRequest = null;
  clearTimers();
  useChatStore.getState().setPendingApproval(null);
}

export function requestApproval(
  req: Omit<ApprovalRequest, 'id' | 'createdAt'>,
  signal?: AbortSignal
): Promise<ApprovalDecision> {
  if (pendingRequest !== null || resolver !== null) {
    return Promise.resolve({
      approved: false,
      feedback: i18n.t('approval.pendingExists'),
    });
  }

  const fullReq: ApprovalRequest = {
    ...req,
    id: generateId(),
    createdAt: Date.now(),
  };

  return new Promise<ApprovalDecision>((resolve) => {
    pendingRequest = fullReq;
    resolver = resolve;
    useChatStore.getState().setPendingApproval(fullReq);

    // abort 信号监听：用户点"停止"时自动取消
    if (signal) {
      if (signal.aborted) {
        resetState();
        resolve({ approved: false, feedback: i18n.t('approval.cancelled') });
        return;
      }
      const onAbort = (): void => {
        if (resolver === resolve) {
          resetState();
          resolve({ approved: false, feedback: i18n.t('approval.cancelled') });
        }
      };
      signal.addEventListener('abort', onAbort, { once: true });
      abortCleanup = () => {
        signal.removeEventListener('abort', onAbort);
      };
    }

    // 超时保护：10 分钟无响应自动取消
    timeoutId = setTimeout((): void => {
      if (resolver === resolve) {
        resetState();
        resolve({ approved: false, feedback: i18n.t('approval.timeoutCancelled') });
      }
    }, APPROVAL_TIMEOUT_MS);
  });
}

export function resolveApproval(decision: ApprovalDecision): void {
  if (!resolver) return;
  const r = resolver;
  resetState();
  r(decision);
}

export function getPendingApproval(): ApprovalRequest | null {
  return pendingRequest;
}

export function cancelApproval(): void {
  if (!resolver) return;
  const r = resolver;
  resetState();
  r({ approved: false, feedback: i18n.t('approval.userCancelled') });
}
