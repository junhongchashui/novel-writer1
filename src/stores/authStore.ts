import { create } from 'zustand';

export interface AuthRole {
  id: number;
  name: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string | null;
  displayName: string | null;
  status: 'active' | 'disabled';
  roles: AuthRole[];
  permissions: string[];
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasAnyUser: boolean;

  init: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (payload: {
    username: string;
    password: string;
    email?: string;
    displayName?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  updateProfile: (payload: {
    email?: string;
    displayName?: string;
  }) => Promise<void>;
  hasPermission: (code: string) => boolean;
  hasRole: (roleName: string) => boolean;
}

const TOKEN_KEY = 'auth_token';

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  token: getToken(),
  isAuthenticated: false,
  isLoading: true,
  hasAnyUser: true,

  init: async () => {
    try {
      const hasAnyUser = await window.electronAPI.auth.hasAnyUser();
      const token = getToken();
      if (token) {
        await get().fetchMe();
      }
      set({ hasAnyUser, isLoading: false });
    } catch {
      set({ hasAnyUser: true, isLoading: false });
    }
  },

  login: async (username: string, password: string) => {
    const result = await window.electronAPI.auth.login({ username, password });
    setToken(result.token);
    set({
      user: result.user as AuthUser,
      token: result.token,
      isAuthenticated: true,
      hasAnyUser: true,
    });
  },

  register: async (payload) => {
    const result = await window.electronAPI.auth.register(payload);
    setToken(result.token);
    set({
      user: result.user as AuthUser,
      token: result.token,
      isAuthenticated: true,
      hasAnyUser: true,
    });
  },

  logout: async () => {
    try {
      await window.electronAPI.auth.logout();
    } finally {
      clearToken();
      set({ user: null, token: null, isAuthenticated: false });
    }
  },

  fetchMe: async () => {
    try {
      const token = getToken();
      const user = await window.electronAPI.auth.me(token ?? undefined);
      if (user) {
        set({ user: user as AuthUser, isAuthenticated: true });
      } else {
        clearToken();
        set({ user: null, token: null, isAuthenticated: false });
      }
    } catch {
      clearToken();
      set({ user: null, token: null, isAuthenticated: false });
    }
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    await window.electronAPI.auth.changePassword({ oldPassword, newPassword });
  },

  updateProfile: async (payload) => {
    await window.electronAPI.auth.updateProfile(payload);
    await get().fetchMe();
  },

  hasPermission: (code: string) => {
    const { user } = get();
    return user?.permissions.includes(code) ?? false;
  },

  hasRole: (roleName: string) => {
    const { user } = get();
    return user?.roles.some((r) => r.name === roleName) ?? false;
  },
}));
