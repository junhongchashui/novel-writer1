import { getDb } from '../db';
import type { ChatMessageRow } from './chatRepo';

export interface ConversationRow {
  id: number;
  project_id: number;
  title: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export function listByProject(projectId: number): ConversationRow[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, project_id, title, sort_order, created_at, updated_at
       FROM conversations WHERE project_id = ? ORDER BY sort_order ASC, id ASC`
    )
    .all(projectId) as ConversationRow[];
}

export function create(projectId: number, title: string): number {
  const db = getDb();
  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM conversations WHERE project_id = ?')
    .get(projectId) as { max_order: number };
  const result = db
    .prepare(
      `INSERT INTO conversations (project_id, title, sort_order) VALUES (?, ?, ?)`
    )
    .run(projectId, title, maxOrder.max_order + 1);
  return result.lastInsertRowid as number;
}

export function rename(id: number, title: string): void {
  const db = getDb();
  db.prepare(
    `UPDATE conversations SET title = ?, updated_at = datetime('now', 'localtime') WHERE id = ?`
  ).run(title, id);
}

export function deleteConversation(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
}

export function getMessages(conversationId: number): ChatMessageRow[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, project_id, role, content, timestamp
       FROM chat_history WHERE conversation_id = ? ORDER BY id ASC`
    )
    .all(conversationId) as ChatMessageRow[];
}

export function replaceMessages(
  conversationId: number,
  messages: Array<{ role: string; content: string }>
): void {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM chat_history WHERE conversation_id = ?').run(conversationId);
    const stmt = db.prepare(
      'INSERT INTO chat_history (project_id, conversation_id, role, content) SELECT project_id, ?, ?, ? FROM conversations WHERE id = ?'
    );
    for (const m of messages) {
      stmt.run(conversationId, m.role, m.content, conversationId);
    }
    db.prepare(
      `UPDATE conversations SET updated_at = datetime('now', 'localtime') WHERE id = ?`
    ).run(conversationId);
  });
  tx();
}
