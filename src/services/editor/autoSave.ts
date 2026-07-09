import { debounce } from '../../utils/debounce';

export interface AutoSaveController {
  start: () => void;
  stop: () => void;
  saveNow: () => Promise<void>;
  markChanged: () => void;
}

export function createAutoSave(
  save: () => Promise<void>,
  delay: number,
): AutoSaveController {
  let active = false;
  let currentSavePromise: Promise<void> | null = null;

  const performSave = async (): Promise<void> => {
    if (!active) {
      return;
    }

    try {
      currentSavePromise = save();
      await currentSavePromise;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('autoSave: save failed', message);
    } finally {
      currentSavePromise = null;
    }
  };

  const debouncedSave = debounce(performSave, delay);

  const markChanged = (): void => {
    if (!active) {
      return;
    }

    debouncedSave();
  };

  const start = (): void => {
    active = true;
  };

  const stop = (): void => {
    active = false;
    debouncedSave.cancel();
  };

  const saveNow = async (): Promise<void> => {
    debouncedSave.cancel();

    if (currentSavePromise) {
      await currentSavePromise;
    }

    await performSave();
  };

  return { start, stop, saveNow, markChanged };
}
