import { getDb } from '../db';

export interface Project {
  id: number;
  name: string;
  total_words: number;
  created_at: string;
  updated_at: string;
  user_id: number | null;
}

export interface ProjectWithWordCount extends Project {
  total_words: number;
}

export function getAllProjects(userId: number): Project[] {
  const db = getDb();

  return db
    .prepare(
      `SELECT p.*, COALESCE(SUM(c.word_count), 0) AS total_words
       FROM projects p
       LEFT JOIN volumes v ON v.project_id = p.id
       LEFT JOIN chapters c ON c.volume_id = v.id
       WHERE p.user_id = ?
       GROUP BY p.id
       ORDER BY p.updated_at DESC`
    )
    .all(userId) as ProjectWithWordCount[];
}

export function createProject(name: string, userId: number): Project {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO projects (name, user_id) VALUES (?, ?)')
    .run(name, userId);

  return db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(result.lastInsertRowid) as Project;
}

export function deleteProject(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
}

export function renameProject(id: number, name: string): void {
  const db = getDb();
  db.prepare(
    "UPDATE projects SET name = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
  ).run(name, id);
}

export function getProject(id: number): ProjectWithWordCount | undefined {
  const db = getDb();

  return db
    .prepare(
      `SELECT p.*, COALESCE(SUM(c.word_count), 0) AS total_words
       FROM projects p
       LEFT JOIN volumes v ON v.project_id = p.id
       LEFT JOIN chapters c ON c.volume_id = v.id
       WHERE p.id = ?
       GROUP BY p.id`
    )
    .get(id) as ProjectWithWordCount | undefined;
}

export function getProjectOwnerId(id: number): number | null {
  const db = getDb();
  const row = db
    .prepare('SELECT user_id FROM projects WHERE id = ?')
    .get(id) as { user_id: number | null } | undefined;
  return row?.user_id ?? null;
}

export function updateProjectTimestamp(id: number): void {
  const db = getDb();
  db.prepare(
    "UPDATE projects SET updated_at = datetime('now', 'localtime') WHERE id = ?"
  ).run(id);
}

export function updateProjectWordCount(id: number): void {
  const db = getDb();
  db.prepare(
    `UPDATE projects
     SET total_words = (
       SELECT COALESCE(SUM(c.word_count), 0)
       FROM volumes v
       JOIN chapters c ON c.volume_id = v.id
       WHERE v.project_id = ?
     ),
     updated_at = datetime('now', 'localtime')
     WHERE id = ?`
  ).run(id, id);
}
