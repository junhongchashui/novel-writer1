import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronAPI {
  project: {
    list: () => Promise<any[]>;
    create: (name: string) => Promise<any>;
    delete: (id: number) => Promise<void>;
    rename: (id: number, name: string) => Promise<void>;
    get: (id: number) => Promise<any>;
    export: (id: number) => Promise<string>;
    import: (zipPath: string) => Promise<any>;
  };
  chapter: {
    listByProject: (projectId: number) => Promise<any[]>;
    create: (volumeId: number, title: string) => Promise<any>;
    update: (id: number, data: { title?: string; content?: string }) => Promise<void>;
    delete: (id: number) => Promise<void>;
    reorder: (items: { id: number; sort_order: number }[]) => Promise<void>;
    merge: (ids: number[], title: string) => Promise<any>;
    search: (projectId: number, query: string) => Promise<any[]>;
  };
  volume: {
    listByProject: (projectId: number) => Promise<any[]>;
    create: (projectId: number, title: string) => Promise<any>;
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
    register: (payload: { username: string; password: string; email?: string; displayName?: string }) => Promise<{ token: string; user: any }>;
    login: (payload: { username: string; password: string }) => Promise<{ token: string; user: any }>;
    logout: () => Promise<void>;
    me: (token?: string) => Promise<any | null>;
    changePassword: (payload: { oldPassword: string; newPassword: string }) => Promise<void>;
    updateProfile: (payload: { email?: string; displayName?: string }) => Promise<void>;
    resetPassword: (payload: { userId: number; newPassword: string }) => Promise<void>;
    hasAnyUser: () => Promise<boolean>;
  };
  user: {
    list: () => Promise<any[]>;
    create: (payload: { username: string; password: string; email?: string; displayName?: string; roleIds?: number[] }) => Promise<any>;
    update: (payload: { id: number; email?: string; displayName?: string; status?: 'active' | 'disabled' }) => Promise<void>;
    delete: (id: number) => Promise<void>;
    setRoles: (payload: { userId: number; roleIds: number[] }) => Promise<void>;
    resetPassword: (payload: { userId: number; newPassword: string }) => Promise<void>;
  };
  role: {
    list: () => Promise<any[]>;
    create: (payload: { name: string; description?: string }) => Promise<any>;
    update: (payload: { id: number; description?: string }) => Promise<void>;
    delete: (id: number) => Promise<void>;
    setPermissions: (payload: { roleId: number; permissionIds: number[] }) => Promise<void>;
    getPermissions: (roleId: number) => Promise<number[]>;
  };
  permission: {
    list: () => Promise<any[]>;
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
}

const api: ElectronAPI = {
  project: {
    list: () => ipcRenderer.invoke('project:list'),
    create: (name: string) => ipcRenderer.invoke('project:create', name),
    delete: (id: number) => ipcRenderer.invoke('project:delete', id),
    rename: (id: number, name: string) => ipcRenderer.invoke('project:rename', id, name),
    get: (id: number) => ipcRenderer.invoke('project:get', id),
    export: (id: number) => ipcRenderer.invoke('project:export', id),
    import: (zipPath: string) => ipcRenderer.invoke('project:import', zipPath),
  },
  chapter: {
    listByProject: (projectId: number) => ipcRenderer.invoke('chapter:listByProject', projectId),
    create: (volumeId: number, title: string) => ipcRenderer.invoke('chapter:create', volumeId, title),
    update: (id: number, data: any) => ipcRenderer.invoke('chapter:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('chapter:delete', id),
    reorder: (items: any[]) => ipcRenderer.invoke('chapter:reorder', items),
    merge: (ids: number[], title: string) => ipcRenderer.invoke('chapter:merge', ids, title),
    search: (projectId: number, query: string) => ipcRenderer.invoke('chapter:search', projectId, query),
  },
  volume: {
    listByProject: (projectId: number) => ipcRenderer.invoke('volume:listByProject', projectId),
    create: (projectId: number, title: string) => ipcRenderer.invoke('volume:create', projectId, title),
    rename: (id: number, title: string) => ipcRenderer.invoke('volume:rename', id, title),
    delete: (id: number) => ipcRenderer.invoke('volume:delete', id),
    reorder: (items: any[]) => ipcRenderer.invoke('volume:reorder', items),
  },
  settings: {
    get: (key: string) => ipcRenderer.invoke('settings:get', key),
    set: (key: string, value: string) => ipcRenderer.invoke('settings:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('settings:delete', key),
    getAll: () => ipcRenderer.invoke('settings:getAll'),
  },
  dialog: {
    openFile: (options?: any) => ipcRenderer.invoke('dialog:openFile', options),
    saveFile: (options?: any) => ipcRenderer.invoke('dialog:saveFile', options),
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
    confirm: (message: string, title?: string) => ipcRenderer.invoke('dialog:confirm', message, title),
  },
  chat: {
    listByProject: (projectId: number) => ipcRenderer.invoke('chat:listByProject', projectId),
    replaceAll: (projectId: number, messages: Array<{ role: string; content: string }>) =>
      ipcRenderer.invoke('chat:replaceAll', projectId, messages),
    clearByProject: (projectId: number) => ipcRenderer.invoke('chat:clearByProject', projectId),
  },
  conversation: {
    list: (projectId: number) => ipcRenderer.invoke('conversation:list', projectId),
    create: (projectId: number, title: string) => ipcRenderer.invoke('conversation:create', projectId, title),
    rename: (conversationId: number, title: string) => ipcRenderer.invoke('conversation:rename', conversationId, title),
    delete: (conversationId: number) => ipcRenderer.invoke('conversation:delete', conversationId),
    getMessages: (conversationId: number) => ipcRenderer.invoke('conversation:getMessages', conversationId),
    replaceMessages: (conversationId: number, messages: Array<{ role: string; content: string }>) =>
      ipcRenderer.invoke('conversation:replaceMessages', conversationId, messages),
  },
  auth: {
    register: (payload) => ipcRenderer.invoke('auth:register', payload),
    login: (payload) => ipcRenderer.invoke('auth:login', payload),
    logout: () => ipcRenderer.invoke('auth:logout'),
    me: (token?: string) => ipcRenderer.invoke('auth:me', token),
    changePassword: (payload) => ipcRenderer.invoke('auth:changePassword', payload),
    updateProfile: (payload) => ipcRenderer.invoke('auth:updateProfile', payload),
    resetPassword: (payload) => ipcRenderer.invoke('auth:resetPassword', payload),
    hasAnyUser: () => ipcRenderer.invoke('auth:hasAnyUser'),
  },
  user: {
    list: () => ipcRenderer.invoke('user:list'),
    create: (payload) => ipcRenderer.invoke('user:create', payload),
    update: (payload) => ipcRenderer.invoke('user:update', payload),
    delete: (id) => ipcRenderer.invoke('user:delete', id),
    setRoles: (payload) => ipcRenderer.invoke('user:setRoles', payload),
    resetPassword: (payload) => ipcRenderer.invoke('user:resetPassword', payload),
  },
  role: {
    list: () => ipcRenderer.invoke('role:list'),
    create: (payload) => ipcRenderer.invoke('role:create', payload),
    update: (payload) => ipcRenderer.invoke('role:update', payload),
    delete: (id) => ipcRenderer.invoke('role:delete', id),
    setPermissions: (payload) => ipcRenderer.invoke('role:setPermissions', payload),
    getPermissions: (roleId) => ipcRenderer.invoke('role:getPermissions', roleId),
  },
  permission: {
    list: () => ipcRenderer.invoke('permission:list'),
  },
  fingerprint: {
    list: () => ipcRenderer.invoke('fingerprint:list'),
    get: (id: number) => ipcRenderer.invoke('fingerprint:get', id),
    getActive: () => ipcRenderer.invoke('fingerprint:getActive'),
    create: (data: any) => ipcRenderer.invoke('fingerprint:create', data),
    update: (id: number, data: any) => ipcRenderer.invoke('fingerprint:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('fingerprint:delete', id),
    activate: (id: number) => ipcRenderer.invoke('fingerprint:activate', id),
    deactivate: () => ipcRenderer.invoke('fingerprint:deactivate'),
    readFile: (filePath: string) => ipcRenderer.invoke('fingerprint:readFile', filePath),
    checkHash: (hash: string) => ipcRenderer.invoke('fingerprint:checkHash', hash),
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);
