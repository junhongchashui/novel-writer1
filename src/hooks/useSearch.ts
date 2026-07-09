import { useState, useCallback, useRef } from 'react';
import { useProjectStore } from '../stores/projectStore';
import type { SearchResult } from '../types/project';

interface UseSearchReturn {
  query: string;
  setQuery: (q: string) => void;
  results: SearchResult[];
  isSearching: boolean;
  search: (q?: string) => void;
  clearSearch: () => void;
}

export function useSearch(projectId?: number): UseSearchReturn {
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSearch = useCallback(() => {
    setQueryState('');
    setResults([]);
    setIsSearching(false);
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const setQuery = useCallback((q: string) => {
    setQueryState(q);

    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    if (!q.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    timerRef.current = setTimeout(async () => {
      try {
        const pid =
          projectId ?? useProjectStore.getState().currentProject?.id;

        if (!pid) {
          setResults([]);
          setIsSearching(false);
          return;
        }

        const raw = await window.electronAPI.chapter.search(pid, q);
        const parsed: SearchResult[] = Array.isArray(raw)
          ? (raw as unknown as SearchResult[])
          : JSON.parse(raw);
        setResults(parsed);
      } catch (err: unknown) {
        setResults([]);
        console.error(
          'useSearch: search failed',
          err instanceof Error ? err.message : String(err),
        );
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, [projectId]);

  const search = useCallback(
    (q?: string) => {
      if (q !== undefined) {
        setQuery(q);
      } else {
        setQuery(query);
      }
    },
    [query, setQuery],
  );

  return { query, setQuery, results, isSearching, search, clearSearch };
}
