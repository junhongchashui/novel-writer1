import type { Project, Volume, Chapter } from '../types/global';

let nextProjectId = 1;
let nextVolumeId = 1;
let nextChapterId = 1;

function now(): string {
  return new Date().toISOString();
}

function loadStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`[mockApi] loadStore('${key}') 解析失败:`, err);
    return fallback;
  }
}

function saveStore(key: string, data: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    // 配额超限等错误必须抛出，避免上游误以为已保存
    console.error(`[mockApi] saveStore('${key}') 失败:`, err);
    throw new Error(`本地存储失败（可能空间不足）: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function getProjects(): Project[] {
  return loadStore<Project[]>('novel_writer_projects', []);
}

function setProjects(projects: Project[]): void {
  saveStore('novel_writer_projects', projects);
}

function getVolumes(): Volume[] {
  return loadStore<Volume[]>('novel_writer_volumes', []);
}

function setVolumes(volumes: Volume[]): void {
  saveStore('novel_writer_volumes', volumes);
}

function getChapters(): Chapter[] {
  return loadStore<Chapter[]>('novel_writer_chapters', []);
}

function setChapters(chapters: Chapter[]): void {
  saveStore('novel_writer_chapters', chapters);
}

function getSettings(): Record<string, string> {
  return loadStore<Record<string, string>>('novel_writer_settings', {});
}

function setSettings(s: Record<string, string>): void {
  saveStore('novel_writer_settings', s);
}

function recoverCounters(): void {
  const projects = getProjects();
  const volumes = getVolumes();
  const chapters = getChapters();
  nextProjectId = Math.max(...projects.map((p) => p.id), 0) + 1;
  nextVolumeId = Math.max(...volumes.map((v) => v.id), 0) + 1;
  nextChapterId = Math.max(...chapters.map((c) => c.id), 0) + 1;
}

recoverCounters();

export const mockApi = {
  project: {
    list: async (): Promise<Project[]> => {
      return getProjects().sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    },
    create: async (name: string): Promise<Project> => {
      const projects = getProjects();
      const p: Project = {
        id: nextProjectId++,
        name,
        total_words: 0,
        created_at: now(),
        updated_at: now(),
      };
      projects.push(p);
      setProjects(projects);

      const volumes = getVolumes();
      const v: Volume = {
        id: nextVolumeId++,
        project_id: p.id,
        title: '第一卷',
        sort_order: 0,
        created_at: now(),
      };
      volumes.push(v);
      setVolumes(volumes);

      return p;
    },
    delete: async (id: number): Promise<void> => {
      let projects = getProjects();
      projects = projects.filter((p) => p.id !== id);
      setProjects(projects);

      let volumes = getVolumes();
      const projectVolumeIds = volumes.filter((v) => v.project_id === id).map((v) => v.id);
      volumes = volumes.filter((v) => v.project_id !== id);
      setVolumes(volumes);

      let chapters = getChapters();
      chapters = chapters.filter((c) => !projectVolumeIds.includes(c.volume_id));
      setChapters(chapters);
    },
    rename: async (id: number, name: string): Promise<void> => {
      const projects = getProjects();
      const idx = projects.findIndex((p) => p.id === id);
      if (idx !== -1) {
        projects[idx] = { ...projects[idx], name, updated_at: now() };
        setProjects(projects);
      }
    },
    get: async (id: number): Promise<Project | null> => {
      const projects = getProjects();
      return projects.find((p) => p.id === id) || null;
    },
    export: async (_id: number): Promise<string> => {
      return '';
    },
    import: async (_zipPath: string): Promise<Project> => {
      const projects = getProjects();
      const p: Project = {
        id: nextProjectId++,
        name: '导入的项目',
        total_words: 0,
        created_at: now(),
        updated_at: now(),
      };
      projects.push(p);
      setProjects(projects);
      return p;
    },
  },
  volume: {
    listByProject: async (projectId: number): Promise<Volume[]> => {
      return getVolumes()
        .filter((v) => v.project_id === projectId)
        .sort((a, b) => a.sort_order - b.sort_order);
    },
    create: async (projectId: number, title: string): Promise<Volume> => {
      const volumes = getVolumes();
      const maxOrder = volumes.filter((v) => v.project_id === projectId).reduce((max, v) => Math.max(max, v.sort_order), 0);
      const v: Volume = {
        id: nextVolumeId++,
        project_id: projectId,
        title,
        sort_order: maxOrder + 1,
        created_at: now(),
      };
      volumes.push(v);
      setVolumes(volumes);
      return v;
    },
    rename: async (id: number, title: string): Promise<void> => {
      const volumes = getVolumes();
      const idx = volumes.findIndex((v) => v.id === id);
      if (idx !== -1) {
        volumes[idx] = { ...volumes[idx], title };
        setVolumes(volumes);
      }
    },
    delete: async (id: number): Promise<void> => {
      let volumes = getVolumes();
      volumes = volumes.filter((v) => v.id !== id);
      setVolumes(volumes);

      let chapters = getChapters();
      chapters = chapters.filter((c) => c.volume_id !== id);
      setChapters(chapters);
    },
    reorder: async (items: { id: number; sort_order: number }[]): Promise<void> => {
      const volumes = getVolumes();
      for (const item of items) {
        const idx = volumes.findIndex((v) => v.id === item.id);
        if (idx !== -1) {
          volumes[idx] = { ...volumes[idx], sort_order: item.sort_order };
        }
      }
      setVolumes(volumes);
    },
  },
  chapter: {
    listByProject: async (projectId: number): Promise<Chapter[]> => {
      const volumeIds = new Set(getVolumes().filter((v) => v.project_id === projectId).map((v) => v.id));
      const allChapters = getChapters();
      return allChapters
        .filter((c) => volumeIds.has(c.volume_id))
        .map((c) => {
          const vol = getVolumes().find((v) => v.id === c.volume_id);
          return { ...c, volume_title: vol?.title || '' };
        })
        .sort((a, b) => a.sort_order - b.sort_order);
    },
    create: async (volumeId: number, title: string): Promise<Chapter> => {
      const chapters = getChapters();
      const maxOrder = chapters.filter((c) => c.volume_id === volumeId).reduce((max, c) => Math.max(max, c.sort_order), 0);
      const c: Chapter = {
        id: nextChapterId++,
        volume_id: volumeId,
        volume_title: '',
        title,
        content: '',
        word_count: 0,
        sort_order: maxOrder + 1,
        created_at: now(),
        updated_at: now(),
        synopsis: '',
      };
      chapters.push(c);
      setChapters(chapters);
      return c;
    },
    update: async (id: number, data: { title?: string; content?: string }): Promise<void> => {
      const chapters = getChapters();
      const idx = chapters.findIndex((c) => c.id === id);
      if (idx !== -1) {
        const updated = { ...chapters[idx], updated_at: now() };
        if (data.title !== undefined) updated.title = data.title;
        if (data.content !== undefined) {
          updated.content = data.content;
          updated.word_count = countWords(data.content);
        }
        chapters[idx] = updated;
        setChapters(chapters);

        const projectId = getVolumes().find((v) => v.id === updated.volume_id)?.project_id;
        if (projectId) recalcProjectWords(projectId);
      }
    },
    delete: async (id: number): Promise<void> => {
      let chapters = getChapters();
      const ch = chapters.find((c) => c.id === id);
      chapters = chapters.filter((c) => c.id !== id);
      setChapters(chapters);

      if (ch) {
        const projectId = getVolumes().find((v) => v.id === ch.volume_id)?.project_id;
        if (projectId) recalcProjectWords(projectId);
      }
    },
    reorder: async (items: { id: number; sort_order: number }[]): Promise<void> => {
      const chapters = getChapters();
      for (const item of items) {
        const idx = chapters.findIndex((c) => c.id === item.id);
        if (idx !== -1) {
          chapters[idx] = { ...chapters[idx], sort_order: item.sort_order };
        }
      }
      setChapters(chapters);
    },
    merge: async (ids: number[], title: string): Promise<Chapter> => {
      const chapters = getChapters();
      const toMerge = chapters.filter((c) => ids.includes(c.id)).sort((a, b) => a.sort_order - b.sort_order);
      if (toMerge.length === 0) throw new Error('No chapters to merge');

      const mergedContent = toMerge.map((c) => c.content).join('\n\n');
      const maxOrder = chapters.reduce((max, c) => Math.max(max, c.sort_order), 0);
      const merged: Chapter = {
        id: nextChapterId++,
        volume_id: toMerge[0].volume_id,
        volume_title: '',
        title,
        content: mergedContent,
        word_count: countWords(mergedContent),
        sort_order: maxOrder + 1,
        created_at: now(),
        updated_at: now(),
        synopsis: '',
      };

      const remaining = chapters.filter((c) => !ids.includes(c.id));
      remaining.push(merged);
      setChapters(remaining);
      return merged;
    },
    search: async (projectId: number, query: string): Promise<any[]> => {
      const volumeIds = new Set(getVolumes().filter((v) => v.project_id === projectId).map((v) => v.id));
      const chapters = getChapters().filter((c) => volumeIds.has(c.volume_id));
      const results: any[] = [];
      const q = query.toLowerCase();
      for (const ch of chapters) {
        if (ch.content.toLowerCase().includes(q) || ch.title.toLowerCase().includes(q)) {
          const idx = ch.content.toLowerCase().indexOf(q);
          const start = Math.max(0, idx - 50);
          const end = Math.min(ch.content.length, idx + query.length + 100);
          const vol = getVolumes().find((v) => v.id === ch.volume_id);
          results.push({
            chapterId: ch.id,
            chapterTitle: ch.title,
            volumeTitle: vol?.title || '',
            snippet: (idx >= 0 ? '...' : '') + ch.content.substring(start, end) + (end < ch.content.length ? '...' : ''),
            lineNumber: ch.content.substring(0, idx).split('\n').length,
            matchIndex: idx,
          });
        }
      }
      return results;
    },
  },
  settings: {
    get: async (key: string): Promise<string | null> => {
      return getSettings()[key] || null;
    },
    set: async (key: string, value: string): Promise<void> => {
      const s = getSettings();
      s[key] = value;
      setSettings(s);
    },
    delete: async (key: string): Promise<void> => {
      const s = getSettings();
      delete s[key];
      setSettings(s);
    },
    getAll: async (): Promise<Record<string, string>> => {
      return getSettings();
    },
  },
  dialog: {
    openFile: async (): Promise<string | null> => {
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.zip';
        input.onchange = () => resolve(input.files?.[0]?.path || null);
        input.oncancel = () => resolve(null);
        input.click();
      });
    },
    saveFile: async (): Promise<string | null> => {
      return null;
    },
    openDirectory: async (): Promise<string | null> => {
      return null;
    },
    confirm: async (message: string, _title?: string): Promise<boolean> => {
      return window.confirm(message);
    },
  },
  chat: {
    listByProject: async (projectId: number): Promise<Array<{ id: number; project_id: number; role: string; content: string; timestamp: string }>> => {
      return loadStore<Array<{ id: number; project_id: number; role: string; content: string; timestamp: string }>>(
        `novel_writer_chat_${projectId}`,
        []
      );
    },
    replaceAll: async (projectId: number, messages: Array<{ role: string; content: string }>): Promise<void> => {
      const rows = messages.map((m, i) => ({
        id: i + 1,
        project_id: projectId,
        role: m.role,
        content: m.content,
        timestamp: new Date().toISOString(),
      }));
      saveStore(`novel_writer_chat_${projectId}`, rows);
    },
    clearByProject: async (projectId: number): Promise<void> => {
      try {
        localStorage.removeItem(`novel_writer_chat_${projectId}`);
      } catch (err) {
        console.error(`[mockApi] chat.clearByProject(${projectId}) 失败:`, err);
      }
    },
  },
};

function countWords(text: string): number {
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
  return chineseChars + englishWords;
}

function recalcProjectWords(projectId: number): void {
  const volumeIds = new Set(getVolumes().filter((v) => v.project_id === projectId).map((v) => v.id));
  const chapters = getChapters().filter((c) => volumeIds.has(c.volume_id));
  const total = chapters.reduce((sum, c) => sum + (c.word_count || 0), 0);
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === projectId);
  if (idx !== -1) {
    projects[idx] = { ...projects[idx], total_words: total, updated_at: now() };
    setProjects(projects);
  }
}
