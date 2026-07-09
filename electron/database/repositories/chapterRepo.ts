import { getDb } from '../db';
import { updateProjectTimestamp, updateProjectWordCount } from './projectRepo';

function countChineseWords(text: string): number {
  if (!text) return 0;
  let count = 0;
  const chineseChars = text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g);
  if (chineseChars) count += chineseChars.length;
  const englishWords = text.match(/[a-zA-Z0-9]+/g);
  if (englishWords) count += englishWords.length;
  return count;
}

export interface Chapter {
  id: number;
  volume_id: number;
  title: string;
  content: string;
  word_count: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  synopsis: string;
}

export interface ChapterWithVolume extends Chapter {
  volume_title: string;
}

export interface ChapterUpdateData {
  title?: string;
  content?: string;
  word_count?: number;
  synopsis?: string;
}

export interface ReorderItem {
  id: number;
  sort_order: number;
}

export function getChaptersByProject(projectId: number): ChapterWithVolume[] {
  const db = getDb();

  return db
    .prepare(
      `SELECT c.*, v.title AS volume_title, v.id AS volume_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE v.project_id = ?
       ORDER BY v.sort_order, c.sort_order`
    )
    .all(projectId) as ChapterWithVolume[];
}

export function createChapter(
  volumeId: number,
  title: string
): Chapter {
  const db = getDb();

  const maxOrder = db
    .prepare(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM chapters WHERE volume_id = ?'
    )
    .get(volumeId) as { next_order: number };

  const result = db
    .prepare(
      'INSERT INTO chapters (volume_id, title, sort_order) VALUES (?, ?, ?)'
    )
    .run(volumeId, title, maxOrder.next_order);

  return db
    .prepare('SELECT * FROM chapters WHERE id = ?')
    .get(result.lastInsertRowid) as Chapter;
}

export function updateChapter(
  id: number,
  data: ChapterUpdateData
): void {
  const db = getDb();
  const sets: string[] = [];
  const values: unknown[] = [];

  if (data.title !== undefined) {
    sets.push('title = ?');
    values.push(data.title);
  }

  if (data.content !== undefined) {
    sets.push('content = ?');
    values.push(data.content);
    // content 变更时自动重算字数（如果调用方未显式传入 word_count）
    if (data.word_count === undefined) {
      sets.push('word_count = ?');
      values.push(countChineseWords(data.content));
    }
  }

  if (data.word_count !== undefined) {
    sets.push('word_count = ?');
    values.push(data.word_count);
  }

  if (data.synopsis !== undefined) {
    sets.push('synopsis = ?');
    values.push(data.synopsis);
  }

  if (sets.length === 0) {
    return;
  }

  sets.push("updated_at = datetime('now', 'localtime')");
  values.push(id);

  db.prepare(`UPDATE chapters SET ${sets.join(', ')} WHERE id = ?`).run(
    ...values
  );
}

export function deleteChapter(id: number): void {
  const db = getDb();

  const chapter = db
    .prepare(
      `SELECT v.project_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE c.id = ?`
    )
    .get(id) as { project_id: number } | undefined;

  if (!chapter) {
    return;
  }

  const projectId = chapter.project_id;

  db.prepare('DELETE FROM chapters WHERE id = ?').run(id);
  updateProjectWordCount(projectId);
  updateProjectTimestamp(projectId);
}

export function reorderChapters(items: ReorderItem[]): void {
  const db = getDb();
  const stmt = db.prepare(
    'UPDATE chapters SET sort_order = ? WHERE id = ?'
  );

  const reorder = db.transaction(
    (items: ReorderItem[]) => {
      for (const item of items) {
        stmt.run(item.sort_order, item.id);
      }
    }
  );

  reorder(items);
}

export function mergeChapters(
  ids: number[],
  title: string
): Chapter | null {
  const db = getDb();

  const merge = db.transaction((ids: number[], title: string) => {
    const chapters = db
      .prepare(
        `SELECT c.*, v.project_id
         FROM chapters c
         JOIN volumes v ON c.volume_id = v.id
         WHERE c.id IN (${ids.map(() => '?').join(',')})
         ORDER BY c.sort_order`
      )
      .all(...ids) as (Chapter & { project_id: number })[];

    if (chapters.length === 0) {
      return null;
    }

    const volumeId = chapters[0].volume_id;
    const projectId = chapters[0].project_id;
    const mergedContent = chapters
      .map((ch) => ch.content || '')
      .filter(Boolean)
      .join('\n\n');
    const wordCount = countChineseWords(mergedContent);

    const maxOrder = db
      .prepare(
        'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM chapters WHERE volume_id = ?'
      )
      .get(volumeId) as { next_order: number };

    const result = db
      .prepare(
        'INSERT INTO chapters (volume_id, title, content, word_count, sort_order) VALUES (?, ?, ?, ?, ?)'
      )
      .run(volumeId, title, mergedContent, wordCount, maxOrder.next_order);

    db.prepare(
      `DELETE FROM chapters WHERE id IN (${ids.map(() => '?').join(',')})`
    ).run(...ids);

    updateProjectWordCount(projectId);
    updateProjectTimestamp(projectId);

    return db
      .prepare('SELECT * FROM chapters WHERE id = ?')
      .get(result.lastInsertRowid) as Chapter;
  });

  return merge(ids, title);
}

export interface SearchResult {
  chapterId: number;
  chapterTitle: string;
  volumeTitle: string;
  snippet: string;
  lineNumber: number;
  matchIndex: number;
}

export function searchChapters(
  projectId: number,
  query: string
): SearchResult[] {
  const db = getDb();
  const likeQuery = `%${query}%`;

  const rows = db
    .prepare(
      `SELECT c.id AS chapter_id, c.title AS chapter_title, c.content,
              v.title AS volume_title, v.id AS volume_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE v.project_id = ? AND (c.content LIKE ? OR c.title LIKE ?)
       ORDER BY v.sort_order, c.sort_order`
    )
    .all(projectId, likeQuery, likeQuery) as Array<{
      chapter_id: number;
      chapter_title: string;
      content: string;
      volume_title: string;
      volume_id: number;
    }>;

  const results: SearchResult[] = [];
  const escapeRegex = (str: string): string =>
    str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  for (const row of rows) {
    const content = row.content || '';
    const title = row.chapter_title || '';
    const queryLower = query.toLowerCase();
    const escapedQuery = escapeRegex(query);
    const regex = new RegExp(escapedQuery, 'gi');

    // 先在标题中搜索
    if (title.toLowerCase().includes(queryLower)) {
      results.push({
        chapterId: row.chapter_id,
        chapterTitle: row.chapter_title,
        volumeTitle: row.volume_title,
        snippet: `标题命中: ${title}`,
        lineNumber: 0,
        matchIndex: results.length,
      });
    }

    // 在正文中搜索
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.toLowerCase().includes(queryLower)) {
        const match = regex.exec(line);
        const matchIndexInLine = match ? match.index : 0;
        // 提取上下文片段（前后各 40 个字符）
        const start = Math.max(0, matchIndexInLine - 40);
        const end = Math.min(line.length, matchIndexInLine + query.length + 40);
        const snippet =
          (start > 0 ? '...' : '') +
          line.slice(start, end) +
          (end < line.length ? '...' : '');

        results.push({
          chapterId: row.chapter_id,
          chapterTitle: row.chapter_title,
          volumeTitle: row.volume_title,
          snippet,
          lineNumber: i + 1,
          matchIndex: results.length,
        });
      }
    }
  }

  return results;
}

export function getChapterById(
  id: number
): (ChapterWithVolume & { project_id: number }) | undefined {
  const db = getDb();

  return db
    .prepare(
      `SELECT c.*, v.title AS volume_title, v.id AS volume_id, v.project_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE c.id = ?`
    )
    .get(id) as (ChapterWithVolume & { project_id: number }) | undefined;
}

export function getAdjacentChapters(
  projectId: number,
  chapterId: number
): { prev: ChapterWithVolume | null; next: ChapterWithVolume | null } {
  const db = getDb();

  const current = db
    .prepare(
      `SELECT c.sort_order, c.volume_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE c.id = ? AND v.project_id = ?`
    )
    .get(chapterId, projectId) as
    | { sort_order: number; volume_id: number }
    | undefined;

  if (!current) {
    return { prev: null, next: null };
  }

  const prev = db
    .prepare(
      `SELECT c.*, v.title AS volume_title, v.id AS volume_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE v.project_id = ?
         AND (v.sort_order < (SELECT sort_order FROM volumes WHERE id = ?)
              OR (v.sort_order = (SELECT sort_order FROM volumes WHERE id = ?)
                  AND c.sort_order < ?))
       ORDER BY v.sort_order DESC, c.sort_order DESC
       LIMIT 1`
    )
    .get(projectId, current.volume_id, current.volume_id, current.sort_order) as
    | ChapterWithVolume
    | undefined;

  const next = db
    .prepare(
      `SELECT c.*, v.title AS volume_title, v.id AS volume_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE v.project_id = ?
         AND (v.sort_order > (SELECT sort_order FROM volumes WHERE id = ?)
              OR (v.sort_order = (SELECT sort_order FROM volumes WHERE id = ?)
                  AND c.sort_order > ?))
       ORDER BY v.sort_order ASC, c.sort_order ASC
       LIMIT 1`
    )
    .get(projectId, current.volume_id, current.volume_id, current.sort_order) as
    | ChapterWithVolume
    | undefined;

  return {
    prev: prev || null,
    next: next || null,
  };
}
