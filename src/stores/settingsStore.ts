import { create } from 'zustand';
import { message } from 'antd';
import { clearClientCache } from '../services/api/client';
import { changeLanguage, type AppLanguage } from '../i18n';
import i18n from '../i18n';

export interface ModelProvider {
  id: string;
  name: string;
  apiKey: string;
  baseUrl: string;
  defaultModel: string;
  contextWindow?: number;
}

export type StylePreference = '平实' | '细腻' | '幽默' | '冷峻' | '诗意';
export type PersonPreference = '第一人称' | '第三人称';

const SETTINGS_KEY = 'app_settings';
const TOKEN_KEY = 'auth_token';

/**
 * 确保主进程的认证 session 已恢复。
 * 主进程重启后内存 session 丢失，此处通过 token 主动恢复，
 * 避免 settings:get/set 因 requireAuth 失败而静默丢数据。
 */
async function ensureAuthSession(): Promise<void> {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;
  try {
    await window.electronAPI.auth.me(token);
  } catch {
    // 认证失败由 authStore 处理，此处静默
  }
}

interface SettingsState {
  providers: ModelProvider[];
  activeProviderId: string;
  stylePreference: StylePreference;
  personPreference: PersonPreference;
  writingHabits: string[];
  extraInstructions: string;
  language: AppLanguage;

  loadSettings: () => Promise<void>;
  addProvider: (p: ModelProvider) => Promise<void>;
  updateProvider: (id: string, p: Partial<ModelProvider>) => Promise<void>;
  deleteProvider: (id: string) => Promise<void>;
  setActiveProvider: (id: string) => Promise<void>;
  setStyle: (s: StylePreference) => Promise<void>;
  setPerson: (p: PersonPreference) => Promise<void>;
  toggleHabit: (h: string) => Promise<void>;
  setExtraInstructions: (text: string) => Promise<void>;
  setLanguage: (lang: AppLanguage) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()((set, get) => {
  // 持久化完整状态（避免部分覆写导致数据丢失）
  const persistSettings = async (): Promise<void> => {
    try {
      await ensureAuthSession();
      const s = get();
      const full = {
        providers: s.providers,
        activeProviderId: s.activeProviderId,
        stylePreference: s.stylePreference,
        personPreference: s.personPreference,
        writingHabits: s.writingHabits,
        extraInstructions: s.extraInstructions,
        language: s.language,
      };
      await window.electronAPI.settings.set(SETTINGS_KEY, JSON.stringify(full));
    } catch (err) {
      console.error('[settingsStore] persistSettings failed:', err);
      message.error(i18n.t('settings.settingsSaveFailed'));
    }
  };

  return {
    providers: [],
    activeProviderId: '',
    stylePreference: '平实',
    personPreference: '第三人称',
    writingHabits: [],
    extraInstructions: '',
    language: 'zh',

    loadSettings: async () => {
      try {
        await ensureAuthSession();
        const raw = await window.electronAPI.settings.get(SETTINGS_KEY);
        if (raw) {
          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(raw) as Record<string, unknown>;
          } catch {
            // 数据损坏，清除并重置
            console.warn('[settingsStore] 设置数据已损坏，已重置为默认值');
            await window.electronAPI.settings.delete(SETTINGS_KEY);
            return;
          }
          const loadedLanguage = (parsed.language as AppLanguage) ?? 'zh';
          changeLanguage(loadedLanguage);
          set({
            providers: (parsed.providers as ModelProvider[]) ?? [],
            activeProviderId: (parsed.activeProviderId as string) ?? '',
            stylePreference: (parsed.stylePreference as StylePreference) ?? '平实',
            personPreference: (parsed.personPreference as PersonPreference) ?? '第三人称',
            writingHabits: (parsed.writingHabits as string[]) ?? [],
            extraInstructions: (parsed.extraInstructions as string) ?? '',
            language: loadedLanguage,
          });
        }
      } catch (err) {
        console.error('[settingsStore] loadSettings failed:', err);
        message.error(i18n.t('settings.loadSettingsFailed'));
      }
    },

    addProvider: async (p: ModelProvider) => {
      set({ providers: [...get().providers, p] });
      await persistSettings();
    },

    updateProvider: async (id: string, p: Partial<ModelProvider>) => {
      set({
        providers: get().providers.map((prov) =>
          prov.id === id ? { ...prov, ...p } : prov
        ),
      });
      await persistSettings();
      // 若修改的是当前激活的供应商，需要清除缓存的 OpenAI 客户端，
      // 否则仍会使用旧的 apiKey / baseUrl / model。
      if (get().activeProviderId === id) {
        clearClientCache();
      }
    },

    deleteProvider: async (id: string) => {
      const activeProviderId =
        get().activeProviderId === id ? '' : get().activeProviderId;
      set({
        providers: get().providers.filter((p) => p.id !== id),
        activeProviderId,
      });
      await persistSettings();
      // 删除的是当前激活供应商时，同样清除缓存
      clearClientCache();
    },

    setActiveProvider: async (id: string) => {
      set({ activeProviderId: id });
      await persistSettings();
      // 切换激活供应商时清除缓存，确保下次请求使用新供应商的凭据
      clearClientCache();
    },

    setStyle: async (s: StylePreference) => {
      set({ stylePreference: s });
      await persistSettings();
    },

    setPerson: async (p: PersonPreference) => {
      set({ personPreference: p });
      await persistSettings();
    },

    toggleHabit: async (h: string) => {
      const writingHabits = get().writingHabits.includes(h)
        ? get().writingHabits.filter((item) => item !== h)
        : [...get().writingHabits, h];
      set({ writingHabits });
      await persistSettings();
    },

    setExtraInstructions: async (text: string) => {
      set({ extraInstructions: text });
      await persistSettings();
    },

    setLanguage: async (lang: AppLanguage) => {
      changeLanguage(lang);
      set({ language: lang });
      await persistSettings();
    },
  };
});
