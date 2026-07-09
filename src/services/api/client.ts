import OpenAI from 'openai';
import { API_TIMEOUT_MS } from '../../consts/product';
import i18n from '../../i18n';

interface ProviderConfig {
  apiKey: string;
  baseURL: string;
}

let cachedClient: OpenAI | null = null;
let cachedProviderId: string | null = null;

export function createClient(provider: ProviderConfig): OpenAI {
  if (!provider.apiKey) {
    throw new Error(i18n.t('errors.apiKeyNotSet'));
  }

  return new OpenAI({
    apiKey: provider.apiKey,
    baseURL: provider.baseURL || 'https://api.openai.com/v1',
    dangerouslyAllowBrowser: true,
    maxRetries: 0,
    timeout: API_TIMEOUT_MS,
  });
}

export async function getActiveClient(): Promise<OpenAI> {
  let raw: string | null;
  try {
    raw = await window.electronAPI.settings.get('app_settings');
  } catch {
    throw new Error(i18n.t('errors.cannotReadSettings'));
  }

  if (!raw) {
    throw new Error(i18n.t('errors.settingsNotFound'));
  }

  let settings: { providers?: Array<{ id: string; apiKey?: string; baseUrl?: string; defaultModel?: string }>; activeProviderId?: string };
  try {
    settings = JSON.parse(raw) as typeof settings;
  } catch {
    throw new Error(i18n.t('errors.settingsCorrupted'));
  }

  const providers = settings.providers ?? [];
  const activeProviderId = settings.activeProviderId ?? '';

  if (!activeProviderId) {
    throw new Error(i18n.t('errors.providerNotSelected'));
  }

  const activeProvider = providers.find(
    (p: { id: string }) => p.id === activeProviderId
  );

  if (!activeProvider) {
    throw new Error(i18n.t('errors.providerNotFound'));
  }

  if (!activeProvider.apiKey) {
    throw new Error(i18n.t('errors.providerApiKeyNotSet'));
  }

  if (
    cachedClient &&
    cachedProviderId === activeProviderId
  ) {
    return cachedClient;
  }

  cachedClient = createClient({
    apiKey: activeProvider.apiKey,
    baseURL: activeProvider.baseUrl || 'https://api.openai.com/v1',
  });
  cachedProviderId = activeProviderId;

  return cachedClient;
}

export function createAbortSignal(existingSignal?: AbortSignal): {
  signal: AbortSignal;
  clearTimeout: () => void;
} {
  const controller = new AbortController();

  if (existingSignal) {
    if (existingSignal.aborted) {
      controller.abort(existingSignal.reason);
      return { signal: controller.signal, clearTimeout: () => {} };
    }
    existingSignal.addEventListener(
      'abort',
      () => controller.abort(existingSignal.reason),
      { once: true }
    );
  }

  const timeoutId = setTimeout(() => {
    controller.abort(new DOMException(i18n.t('errors.requestTimeout'), 'TimeoutError'));
  }, API_TIMEOUT_MS);

  return {
    signal: controller.signal,
    clearTimeout: () => clearTimeout(timeoutId),
  };
}

export function clearClientCache(): void {
  cachedClient = null;
  cachedProviderId = null;
}
