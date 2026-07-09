import type { SearchResult } from '../../types/project';

interface SearchResponse {
  id: number;
  title: string;
  volume_title: string;
  volume_id: number;
  project_id: number;
  content: string;
}

export type { SearchResult };

export async function searchInChapters(
  projectId: number,
  query: string,
): Promise<SearchResult[]> {
  const raw = await window.electronAPI.chapter.search(projectId, query);

  if (Array.isArray(raw)) {
    return raw as unknown as SearchResult[];
  }

  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as SearchResult[];
    } catch {
      return [];
    }
  }

  return [];
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightMatches(text: string, query: string): string {
  if (!query.trim() || !text) {
    return escapeHtml(text);
  }

  const escaped = escapeRegex(query.trim());
  const regex = new RegExp(`(${escaped})`, 'gi');

  return escapeHtml(text).replace(regex, '<mark>$1</mark>');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
