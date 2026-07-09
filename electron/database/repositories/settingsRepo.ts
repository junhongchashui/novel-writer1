import { getDb } from '../db';

export function getSetting(userId: number, key: string): string | null {
  const db = getDb();
  const row = db
    .prepare('SELECT value FROM settings WHERE user_id = ? AND key = ?')
    .get(userId, key) as { value: string } | undefined;

  return row ? row.value : null;
}

export function setSetting(userId: number, key: string, value: string): void {
  const db = getDb();
  db.prepare(
    'INSERT OR REPLACE INTO settings (user_id, key, value) VALUES (?, ?, ?)'
  ).run(userId, key, value);
}

export function deleteSetting(userId: number, key: string): void {
  const db = getDb();
  db.prepare('DELETE FROM settings WHERE user_id = ? AND key = ?').run(userId, key);
}

export function getAllSettings(userId: number): Record<string, string> {
  const db = getDb();
  const rows = db
    .prepare('SELECT key, value FROM settings WHERE user_id = ?')
    .all(userId) as Array<{ key: string; value: string }>;

  const result: Record<string, string> = {};
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}
