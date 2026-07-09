import { getDb } from '../db';

export interface FingerprintRow {
  id: number;
  user_id: number;
  name: string;
  source_file: string | null;
  source_file_hash: string | null;
  sample_excerpt: string | null;
  fingerprint_json: string;
  summary: string | null;
  word_count: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface FingerprintCreateData {
  name: string;
  source_file?: string | null;
  source_file_hash?: string | null;
  sample_excerpt?: string | null;
  fingerprint_json: string;
  summary?: string | null;
  word_count?: number;
}

export function getAllFingerprints(userId: number): FingerprintRow[] {
  const db = getDb();
  return db
    .prepare(
      'SELECT * FROM style_fingerprints WHERE user_id = ? ORDER BY created_at DESC'
    )
    .all(userId) as FingerprintRow[];
}

export function getFingerprintById(
  userId: number,
  id: number
): FingerprintRow | undefined {
  const db = getDb();
  return db
    .prepare('SELECT * FROM style_fingerprints WHERE user_id = ? AND id = ?')
    .get(userId, id) as FingerprintRow | undefined;
}

export function getActiveFingerprint(
  userId: number
): FingerprintRow | undefined {
  const db = getDb();
  return db
    .prepare(
      'SELECT * FROM style_fingerprints WHERE user_id = ? AND is_active = 1 LIMIT 1'
    )
    .get(userId) as FingerprintRow | undefined;
}

export function createFingerprint(
  userId: number,
  data: FingerprintCreateData
): FingerprintRow {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO style_fingerprints
       (user_id, name, source_file, source_file_hash, sample_excerpt, fingerprint_json, summary, word_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      data.name,
      data.source_file ?? null,
      data.source_file_hash ?? null,
      data.sample_excerpt ?? null,
      data.fingerprint_json,
      data.summary ?? null,
      data.word_count ?? 0
    );

  return getFingerprintById(userId, Number(result.lastInsertRowid))!;
}

export function updateFingerprint(
  userId: number,
  id: number,
  data: Partial<FingerprintCreateData>
): void {
  const db = getDb();
  const fields: string[] = [];
  const values: unknown[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.fingerprint_json !== undefined) {
    fields.push('fingerprint_json = ?');
    values.push(data.fingerprint_json);
  }
  if (data.summary !== undefined) {
    fields.push('summary = ?');
    values.push(data.summary);
  }

  if (fields.length === 0) return;

  fields.push("updated_at = datetime('now', 'localtime')");
  values.push(id, userId);

  db.prepare(
    `UPDATE style_fingerprints SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`
  ).run(...values);
}

export function deleteFingerprint(userId: number, id: number): void {
  const db = getDb();
  db.prepare(
    'DELETE FROM style_fingerprints WHERE id = ? AND user_id = ?'
  ).run(id, userId);
}

export function activateFingerprint(userId: number, id: number): void {
  const db = getDb();
  const transaction = db.transaction(() => {
    db.prepare(
      'UPDATE style_fingerprints SET is_active = 0 WHERE user_id = ?'
    ).run(userId);

    if (id > 0) {
      db.prepare(
        'UPDATE style_fingerprints SET is_active = 1 WHERE id = ? AND user_id = ?'
      ).run(id, userId);
    }
  });
  transaction();
}

export function findByHash(
  userId: number,
  hash: string
): FingerprintRow | undefined {
  const db = getDb();
  return db
    .prepare(
      'SELECT * FROM style_fingerprints WHERE user_id = ? AND source_file_hash = ? LIMIT 1'
    )
    .get(userId, hash) as FingerprintRow | undefined;
}
