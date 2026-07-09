export {};

declare global {
  interface Window {
    electronAPI: {
      project: {
        list: () => Promise<Project[]>;
        create: (name: string) => Promise<Project>;
        delete: (id: number) => Promise<void>;
        rename: (id: number, name: string) => Promise<void>;
        get: (id: number) => Promise<Project | null>;
        export: (id: number) => Promise<string>;
        import: (zipPath: string) => Promise<Project>;
      };
      chapter: {
        listByProject: (projectId: number) => Promise<Chapter[]>;
        create: (volumeId: number, title: string) => Promise<Chapter>;
        update: (id: number, data: { title?: string; content?: string; synopsis?: string }) => Promise<void>;
        delete: (id: number) => Promise<void>;
        reorder: (items: { id: number; sort_order: number }[]) => Promise<void>;
        merge: (ids: number[], title: string) => Promise<Chapter>;
        search: (projectId: number, query: string) => Promise<SearchResult[]>;
      };
      volume: {
        listByProject: (projectId: number) => Promise<Volume[]>;
        create: (projectId: number, title: string) => Promise<Volume>;
        rename: (id: number, title: string) => Promise<void>;
        delete: (id: number) => Promise<void>;
        reorder: (items: { id: number; sort_order: number }[]) => Promise<void>;
      };
      settings: {
        get: (key: string) => Promise<string | null>;
        set: (key: string, value: string) => Promise<void>;
        delete: (key: string) => Promise<void>;
        getAll: () => Promise<Record<string, string>>;
      };
      dialog: {
      openFile: (options?: { filters?: { name: string; extensions: string[] }[] }) => Promise<string | null>;
      saveFile: (options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }) => Promise<string | null>;
      openDirectory: () => Promise<string | null>;
      confirm: (message: string, title?: string) => Promise<boolean>;
    };
    chat: {
      listByProject: (projectId: number) => Promise<Array<{ id: number; project_id: number; role: string; content: string; timestamp: string }>>;
      replaceAll: (projectId: number, messages: Array<{ role: string; content: string }>) => Promise<void>;
      clearByProject: (projectId: number) => Promise<void>;
    };
    conversation: {
      list: (projectId: number) => Promise<Array<{ id: number; project_id: number; title: string; sort_order: number; created_at: string; updated_at: string }>>;
      create: (projectId: number, title: string) => Promise<number>;
      rename: (conversationId: number, title: string) => Promise<void>;
      delete: (conversationId: number) => Promise<void>;
      getMessages: (conversationId: number) => Promise<Array<{ id: number; project_id: number; role: string; content: string; timestamp: string }>>;
      replaceMessages: (conversationId: number, messages: Array<{ role: string; content: string }>) => Promise<void>;
    };
    auth: {
      register: (payload: { username: string; password: string; email?: string; displayName?: string }) => Promise<{ token: string; user: AuthUser }>;
      login: (payload: { username: string; password: string }) => Promise<{ token: string; user: AuthUser }>;
      logout: () => Promise<void>;
      me: (token?: string) => Promise<AuthUser | null>;
      changePassword: (payload: { oldPassword: string; newPassword: string }) => Promise<void>;
      updateProfile: (payload: { email?: string; displayName?: string }) => Promise<void>;
      resetPassword: (payload: { userId: number; newPassword: string }) => Promise<void>;
      hasAnyUser: () => Promise<boolean>;
    };
    user: {
      list: () => Promise<UserRow[]>;
      create: (payload: { username: string; password: string; email?: string; displayName?: string; roleIds?: number[] }) => Promise<UserRow>;
      update: (payload: { id: number; email?: string; displayName?: string; status?: 'active' | 'disabled' }) => Promise<void>;
      delete: (id: number) => Promise<void>;
      setRoles: (payload: { userId: number; roleIds: number[] }) => Promise<void>;
      resetPassword: (payload: { userId: number; newPassword: string }) => Promise<void>;
    };
    role: {
      list: () => Promise<RoleRow[]>;
      create: (payload: { name: string; description?: string }) => Promise<RoleRow>;
      update: (payload: { id: number; description?: string }) => Promise<void>;
      delete: (id: number) => Promise<void>;
      setPermissions: (payload: { roleId: number; permissionIds: number[] }) => Promise<void>;
      getPermissions: (roleId: number) => Promise<number[]>;
    };
    permission: {
      list: () => Promise<PermissionRow[]>;
    };
    fingerprint: {
      list: () => Promise<any[]>;
      get: (id: number) => Promise<any | undefined>;
      getActive: () => Promise<any | undefined>;
      create: (data: any) => Promise<any>;
      update: (id: number, data: any) => Promise<void>;
      delete: (id: number) => Promise<void>;
      activate: (id: number) => Promise<void>;
      deactivate: () => Promise<void>;
      readFile: (filePath: string) => Promise<{ content: string; hash: string }>;
      checkHash: (hash: string) => Promise<any | null>;
    };
  };
}
}

export interface AuthUser {
  id: number;
  username: string;
  email: string | null;
  displayName: string | null;
  status: 'active' | 'disabled';
  roles: Array<{ id: number; name: string }>;
  permissions: string[];
}

export interface UserRow {
  id: number;
  username: string;
  email: string | null;
  displayName: string | null;
  status: 'active' | 'disabled';
  roles: Array<{ id: number; name: string }>;
  permissions: string[];
  createdAt: string;
}

export interface RoleRow {
  id: number;
  name: string;
  description: string | null;
  isSystem: boolean;
  createdAt: string;
}

export interface PermissionRow {
  id: number;
  code: string;
  name: string;
  description: string | null;
  category: string;
}

export interface Project {
  id: number;
  name: string;
  total_words: number;
  created_at: string;
  updated_at: string;
}

export interface Volume {
  id: number;
  project_id: number;
  title: string;
  sort_order: number;
  created_at: string;
}

export interface Chapter {
  id: number;
  volume_id: number;
  volume_title: string;
  title: string;
  content: string;
  word_count: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  synopsis: string;
}

export interface SearchResult {
  chapterId: number;
  chapterTitle: string;
  volumeTitle: string;
  snippet: string;
  lineNumber: number;
  matchIndex: number;
}

export interface AppSettings {
  api_key: string;
  api_base_url: string;
  model: string;
  max_tokens: number;
  temperature: number;
  auto_save: boolean;
  auto_save_interval: number;
  theme: 'light' | 'dark';
  language: string;
}

export interface WritingPreferences {
  style: string;
  person: 'first' | 'third';
  tone: string;
  genre: string;
  target_audience: string;
  chapter_length: string;
  custom_instructions: string;
}
