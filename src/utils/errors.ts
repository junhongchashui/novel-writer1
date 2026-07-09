import i18n from '../i18n';

export class NovelWriterError extends Error {
  public readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'NovelWriterError';
    this.code = code;
    Object.setPrototypeOf(this, NovelWriterError.prototype);
  }
}

export function errorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  if (typeof err === 'string') {
    return err;
  }
  if (err && typeof err === 'object' && 'message' in err) {
    return String((err as { message: unknown }).message);
  }
  try {
    return JSON.stringify(err);
  } catch {
    return i18n.t('errors.unknown');
  }
}

export function handleApiError(
  err: unknown,
  context?: string
): { message: string; retryable: boolean } {
  if (isTimeoutError(err)) {
    const msg = i18n.t('errors.timeout');
    return {
      message: context ? `${context}: ${msg}` : msg,
      retryable: true,
    };
  }

  if (isAbortError(err)) {
    const msg = i18n.t('errors.aborted');
    return {
      message: context ? `${context}: ${msg}` : msg,
      retryable: true,
    };
  }

  const msg = errorMessage(err);

  if (msg.includes('timeout') || msg.includes('ETIMEDOUT') || msg.includes('TimeoutError')) {
    const translated = i18n.t('errors.timeoutShort');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: true,
    };
  }

  if (
    msg.includes('ECONNRESET') ||
    msg.includes('ENETUNREACH') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('fetch failed') ||
    msg.includes('network') ||
    msg.includes('Failed to fetch')
  ) {
    const translated = i18n.t('errors.networkFailed');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: true,
    };
  }

  if (msg.includes('429') || msg.includes('rate_limit')) {
    const translated = i18n.t('errors.rateLimited');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: true,
    };
  }

  if (
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('internal_error')
  ) {
    const translated = i18n.t('errors.serverUnavailable');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: true,
    };
  }

  const errStatus = (err as { status?: number }).status;
  if (errStatus === 401 || errStatus === 403 || msg.includes('401 Unauthorized') || msg.includes('403 Forbidden')) {
    const translated = i18n.t('errors.authFailed');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: false,
    };
  }

  if (msg.includes('402') || msg.includes('429') || msg.includes('rate_limit')) {
    const translated = i18n.t('errors.authFailed');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: false,
    };
  }

  if (msg.includes('insufficient_quota') || msg.includes('billing')) {
    const translated = i18n.t('errors.quotaExceeded');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: false,
    };
  }

  if (msg.includes('context_length_exceeded') || msg.includes('max_tokens')) {
    const translated = i18n.t('errors.contextLengthExceeded');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: false,
    };
  }

  if (msg.includes('content_filter') || msg.includes('content_policy')) {
    const translated = i18n.t('errors.contentFiltered');
    return {
      message: context ? `${context}: ${translated}` : translated,
      retryable: false,
    };
  }

  return {
    message: context ? `${context}: ${msg}` : msg,
    retryable: false,
  };
}

export function isTimeoutError(err: unknown): boolean {
  if (err instanceof DOMException && err.name === 'TimeoutError') {
    return true;
  }
  if (
    err &&
    typeof err === 'object' &&
    'name' in err &&
    (err as { name: string }).name === 'TimeoutError'
  ) {
    return true;
  }
  if (
    err &&
    typeof err === 'object' &&
    'reason' in err
  ) {
    const reason = (err as { reason: unknown }).reason;
    if (reason instanceof DOMException && reason.name === 'TimeoutError') {
      return true;
    }
  }
  return false;
}

export function isAbortError(err: unknown): boolean {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return true;
  }

  if (
    err &&
    typeof err === 'object' &&
    'name' in err &&
    (err as { name: string }).name === 'AbortError'
  ) {
    return true;
  }

  const msg = errorMessage(err);
  return msg.includes('aborted') || msg.includes('AbortError');
}
