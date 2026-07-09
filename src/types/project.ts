export type {
  Project,
  Volume,
  Chapter,
  AppSettings,
  WritingPreferences,
} from './global';

export interface ExportOptions {
  format: 'txt' | 'html' | 'epub' | 'docx';
  includeVolumeTitles: boolean;
  includeMetadata: boolean;
  selectedChapterIds: number[];
  selectedVolumeIds: number[];
}

export interface ImportResult {
  projectId: number;
  projectName: string;
  volumesImported: number;
  chaptersImported: number;
  totalWordsImported: number;
  warnings: string[];
}

export interface ExportResult {
  filePath: string;
  fileName: string;
  format: string;
  totalChapters: number;
  totalWords: number;
}

export interface SearchResult {
  chapterId: number;
  chapterTitle: string;
  volumeTitle: string;
  snippet: string;
  lineNumber: number;
  matchIndex: number;
}

export interface SearchQuery {
  projectId: number;
  query: string;
  caseSensitive: boolean;
  wholeWord: boolean;
  regex: boolean;
  scope: 'current_chapter' | 'current_volume' | 'entire_project';
}

export interface ProjectStats {
  projectId: number;
  totalChapters: number;
  totalVolumes: number;
  totalWords: number;
  averageWordsPerChapter: number;
  longestChapter: { id: number; title: string; wordCount: number };
  shortestChapter: { id: number; title: string; wordCount: number };
  createdAt: string;
  lastModified: string;
}
