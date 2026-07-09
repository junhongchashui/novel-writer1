import { MAX_RETRIES } from '../../consts/product';
import { handleApiError, isAbortError, isTimeoutError } from '../../utils/errors';

export interface RetryOptions {
  maxRetries?: number;
  delayMs?: number;
  onRetry?: (attempt: number, error: Error) => void;
}

const DEFAULT_DELAY_MS = 1000;

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const maxRetries = options.maxRetries ?? MAX_RETRIES;
  const delayMs = options.delayMs ?? DEFAULT_DELAY_MS;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;

      if (attempt >= maxRetries) {
        break;
      }

      // 超时错误可重试（不在此抛出）
      const isTimeout = isTimeoutError(err);

      // 用户主动中止：立即抛出，不重试
      if (!isTimeout && isAbortError(err)) {
        throw err;
      }

      const { retryable } = handleApiError(err);
      // 超时强制视为可重试
      if (!retryable && !isTimeout) {
        throw err;
      }

      const errorObj = err instanceof Error ? err : new Error(String(err));

      if (options.onRetry) {
        options.onRetry(attempt + 1, errorObj);
      }

      const backoffMs = delayMs * (attempt + 1);
      await sleep(backoffMs);
    }
  }

  throw lastError;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
