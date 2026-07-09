import { create } from 'zustand';
import { message } from 'antd';
import { generateFingerprint } from '../services/fingerprint/analyzer';
import type { FingerprintRecord, FingerprintProgressEvent, StyleFingerprint } from '../types/fingerprint';
import i18n from '../i18n';

interface FingerprintState {
  list: FingerprintRecord[];
  activeFingerprint: FingerprintRecord | null;
  isGenerating: boolean;
  progress: FingerprintProgressEvent | null;

  loadList: () => Promise<void>;
  loadActive: () => Promise<void>;
  generateFromContent: (params: {
    name: string;
    filePath: string;
    content: string;
    hash: string;
  }) => Promise<FingerprintRecord | null>;
  activate: (id: number) => Promise<void>;
  deactivate: () => Promise<void>;
  remove: (id: number) => Promise<void>;
  rename: (id: number, name: string) => Promise<void>;
  clearProgress: () => void;
}

function rowToRecord(row: any): FingerprintRecord {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    sourceFile: row.source_file,
    sourceFileHash: row.source_file_hash,
    sampleExcerpt: row.sample_excerpt,
    fingerprint: JSON.parse(row.fingerprint_json) as StyleFingerprint,
    summary: row.summary,
    wordCount: row.word_count,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const useFingerprintStore = create<FingerprintState>()((set, get) => ({
  list: [],
  activeFingerprint: null,
  isGenerating: false,
  progress: null,

  loadList: async () => {
    try {
      const rows = await window.electronAPI.fingerprint.list();
      const records = rows.map(rowToRecord);
      set({ list: records });
    } catch (err) {
      console.error('[fingerprintStore] loadList failed:', err);
    }
  },

  loadActive: async () => {
    try {
      const row = await window.electronAPI.fingerprint.getActive();
      set({ activeFingerprint: row ? rowToRecord(row) : null });
    } catch (err) {
      console.error('[fingerprintStore] loadActive failed:', err);
    }
  },

  generateFromContent: async ({ name, filePath, content, hash }) => {
    set({ isGenerating: true, progress: null });
    try {
      const result = await generateFingerprint(content, (event) => {
        set({ progress: event });
      });

      const row = await window.electronAPI.fingerprint.create({
        name,
        source_file: filePath,
        source_file_hash: hash,
        sample_excerpt: result.sampleExcerpt,
        fingerprint_json: JSON.stringify(result.fingerprint, null, 2),
        summary: result.summary,
        word_count: result.wordCount,
      });

      const record = rowToRecord(row);
      await get().loadList();
      message.success(i18n.t('fingerprint.generateSuccess', { name }));
      return record;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(i18n.t('fingerprint.generateFailed', { message: errMsg }));
      set({ progress: { stage: 'error', message: errMsg } });
      return null;
    } finally {
      set({ isGenerating: false });
    }
  },

  activate: async (id) => {
    try {
      await window.electronAPI.fingerprint.activate(id);
      await get().loadList();
      await get().loadActive();
      message.success(i18n.t('fingerprint.activated'));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(i18n.t('fingerprint.activateFailed', { message: errMsg }));
    }
  },

  deactivate: async () => {
    try {
      await window.electronAPI.fingerprint.deactivate();
      await get().loadList();
      await get().loadActive();
      message.success(i18n.t('fingerprint.deactivateSuccess'));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(i18n.t('fingerprint.deactivateFailed', { message: errMsg }));
    }
  },

  remove: async (id) => {
    try {
      await window.electronAPI.fingerprint.delete(id);
      await get().loadList();
      await get().loadActive();
      message.success(i18n.t('fingerprint.deleted'));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(i18n.t('fingerprint.deleteFailed', { message: errMsg }));
    }
  },

  rename: async (id, name) => {
    try {
      await window.electronAPI.fingerprint.update(id, { name });
      await get().loadList();
      await get().loadActive();
      message.success(i18n.t('fingerprint.renameSuccess'));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(i18n.t('fingerprint.renameFailed', { message: errMsg }));
    }
  },

  clearProgress: () => set({ progress: null }),
}));
