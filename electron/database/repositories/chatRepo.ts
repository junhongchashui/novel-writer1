import { getDb } from '../db';

export interface ChatMessageRow {
  id: number;
  project_id: number;
  conversation_id?: number;
  role: string;
  content: string;
  timestamp: string;
}

/**
 * 获取指定项目的全部聊天记录（按时间升序）。
 * content 字段存储的是 Message JSON（含 toolCalls 等），由前端解析。
 */
export function listByProject(projectId: number): ChatMessageRow[] {
  const db = getDb();
  return db
    .prepare(
      'SELECT id, project_id, role, content, timestamp FROM chat_history WHERE project_id = ? ORDER BY id ASC'
    )
    .all(projectId) as ChatMessageRow[];
}

/**
 * 追加一条消息到聊天历史。
 * content 存储完整的 Message JSON。
 */
export function addMessage(
  projectId: number,
  role: string,
  content: string
): number {
  const db = getDb();
  const result = db
    .prepare(
      'INSERT INTO chat_history (project_id, role, content) VALUES (?, ?, ?)'
    )
    .run(projectId, role, content);
  return result.lastInsertRowid as number;
}

/**
 * 批量替换指定项目的全部聊天记录（先删后插）。
 * 用于前端同步整个消息列表。
 */
export function replaceAll(
  projectId: number,
  messages: Array<{ role: string; content: string }>
): void {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM chat_history WHERE project_id = ?').run(projectId);
    const stmt = db.prepare(
      'INSERT INTO chat_history (project_id, role, content) VALUES (?, ?, ?)'
    );
    for (const m of messages) {
      stmt.run(projectId, m.role, m.content);
    }
  });
  tx();
}

/**
 * 清空指定项目的聊天历史。
 */
export function clearByProject(projectId: number): void {
  const db = getDb();
  db.prepare('DELETE FROM chat_history WHERE project_id = ?').run(projectId);
}
