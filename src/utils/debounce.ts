export interface DebouncedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel: () => void;
  flush: () => void;
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): DebouncedFunction<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pendingArgs: Parameters<T> | null = null;

  const debounced = (...args: Parameters<T>): void => {
    pendingArgs = args;
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      if (pendingArgs) {
        fn(...pendingArgs);
        pendingArgs = null;
      }
    }, delay);
  };

  debounced.cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pendingArgs = null;
  };

  debounced.flush = (): void => {
    if (timer !== null && pendingArgs) {
      clearTimeout(timer);
      timer = null;
      fn(...pendingArgs);
      pendingArgs = null;
    }
  };

  return debounced;
}

export interface ThrottledFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel: () => void;
}

export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): ThrottledFunction<T> {
  let lastCallTime = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pendingArgs: Parameters<T> | null = null;

  const invoke = (): void => {
    lastCallTime = Date.now();
    timer = null;
    if (pendingArgs) {
      fn(...pendingArgs);
      pendingArgs = null;
    }
  };

  const throttled = (...args: Parameters<T>): void => {
    const now = Date.now();
    const elapsed = now - lastCallTime;

    pendingArgs = args;

    if (elapsed >= delay) {
      invoke();
    } else if (timer === null) {
      timer = setTimeout(invoke, delay - elapsed);
    }
  };

  throttled.cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pendingArgs = null;
  };

  return throttled;
}
