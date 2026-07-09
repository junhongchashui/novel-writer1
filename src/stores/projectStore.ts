import { create } from 'zustand';
import type { Project, Volume, Chapter } from '../types/global.d';

const MAX_UNDO_HISTORY = 50;

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  volumes: Volume[];
  chapters: Chapter[];
  currentChapterId: number | null;

  loadProjects: () => Promise<void>;
  createProject: (name: string) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  renameProject: (id: number, name: string) => Promise<void>;
  openProject: (id: number) => Promise<void>;
  closeProject: () => void;
  loadVolumes: () => Promise<void>;
  createVolume: (title: string) => Promise<void>;
  renameVolume: (id: number, title: string) => Promise<void>;
  deleteVolume: (id: number) => Promise<void>;
  reorderVolumes: (items: { id: number; sort_order: number }[]) => Promise<void>;
  loadChapters: () => Promise<void>;
  createChapter: (volumeId: number, title: string) => Promise<void>;
  updateChapterContent: (id: number, content: string) => Promise<void>;
  deleteChapter: (id: number) => Promise<void>;
  renameChapter: (id: number, title: string) => Promise<void>;
  reorderChapters: (items: { id: number; sort_order: number }[]) => Promise<void>;
  selectChapter: (id: number | null) => void;
  mergeChapters: (ids: number[], title: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  projects: [],
  currentProject: null,
  volumes: [],
  chapters: [],
  currentChapterId: null,

  loadProjects: async () => {
    try {
      const projects = await window.electronAPI.project.list();
      set({ projects: projects as Project[] });
    } catch (e) {
      console.error('loadProjects failed:', e);
    }
  },

  createProject: async (name: string) => {
    try {
      await window.electronAPI.project.create(name);
      await get().loadProjects();
    } catch (e) {
      console.error('createProject failed:', e);
      throw e;
    }
  },

  deleteProject: async (id: number) => {
    await window.electronAPI.project.delete(id);
    const { currentProject } = get();
    if (currentProject?.id === id) {
      set({ currentProject: null, volumes: [], chapters: [], currentChapterId: null });
    }
    await get().loadProjects();
  },

  renameProject: async (id: number, name: string) => {
    await window.electronAPI.project.rename(id, name);
    await get().loadProjects();
  },

  openProject: async (id: number) => {
    const project = await window.electronAPI.project.get(id);
    set({
      currentProject: project as Project,
      volumes: [],
      chapters: [],
      currentChapterId: null,
    });
    await get().loadVolumes();
    await get().loadChapters();
  },

  closeProject: () => {
    set({ currentProject: null, volumes: [], chapters: [], currentChapterId: null });
  },

  loadVolumes: async () => {
    const { currentProject } = get();
    if (!currentProject) return;
    const volumes = await window.electronAPI.volume.listByProject(currentProject.id);
    set({ volumes: volumes as Volume[] });
  },

  createVolume: async (title: string) => {
    const { currentProject } = get();
    if (!currentProject) return;
    await window.electronAPI.volume.create(currentProject.id, title);
    await get().loadVolumes();
  },

  renameVolume: async (id: number, title: string) => {
    await window.electronAPI.volume.rename(id, title);
    await get().loadVolumes();
  },

  deleteVolume: async (id: number) => {
    await window.electronAPI.volume.delete(id);
    await get().loadVolumes();
    await get().loadChapters();
  },

  reorderVolumes: async (items: { id: number; sort_order: number }[]) => {
    await window.electronAPI.volume.reorder(items);
    await get().loadVolumes();
  },

  loadChapters: async () => {
    const { currentProject } = get();
    if (!currentProject) return;
    const chapters = await window.electronAPI.chapter.listByProject(currentProject.id);
    set({ chapters: chapters as Chapter[] });
  },

  createChapter: async (volumeId: number, title: string) => {
    await window.electronAPI.chapter.create(volumeId, title);
    await get().loadChapters();
  },

  updateChapterContent: async (id: number, content: string) => {
    await window.electronAPI.chapter.update(id, { content });
    await get().loadChapters();
  },

  deleteChapter: async (id: number) => {
    const { currentChapterId } = get();
    await window.electronAPI.chapter.delete(id);
    if (currentChapterId === id) {
      set({ currentChapterId: null });
    }
    await get().loadChapters();
  },

  renameChapter: async (id: number, title: string) => {
    await window.electronAPI.chapter.update(id, { title });
    await get().loadChapters();
  },

  reorderChapters: async (items: { id: number; sort_order: number }[]) => {
    await window.electronAPI.chapter.reorder(items);
    await get().loadChapters();
  },

  selectChapter: (id: number | null) => {
    set({ currentChapterId: id });
  },

  mergeChapters: async (ids: number[], title: string) => {
    await window.electronAPI.chapter.merge(ids, title);
    await get().loadChapters();
  },
}));
