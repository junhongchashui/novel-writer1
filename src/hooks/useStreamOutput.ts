import { useState, useCallback } from 'react';

interface UseStreamOutputReturn {
  displayText: string;
  startStream: () => void;
  appendDelta: (delta: string) => void;
  endStream: () => string;
}

export function useStreamOutput(): UseStreamOutputReturn {
  const [displayText, setDisplayText] = useState('');

  const startStream = useCallback(() => {
    setDisplayText('');
  }, []);

  const appendDelta = useCallback((delta: string) => {
    setDisplayText((prev) => prev + delta);
  }, []);

  const endStream = useCallback((): string => {
    let finalText = '';
    setDisplayText((prev) => {
      finalText = prev;
      return prev;
    });
    return finalText;
  }, []);

  return { displayText, startStream, appendDelta, endStream };
}
