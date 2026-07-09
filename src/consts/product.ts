export const APP_NAME = 'NovelWriter';
export const APP_VERSION = '1.0.0';

export const DEFAULT_MODEL = 'gpt-4o';
export const DEFAULT_MAX_TOKENS = 8192;
export const DEFAULT_TEMPERATURE = 0.8;

export const MAX_CHAT_ROUNDS = 20;
export const MAX_HISTORY_STEPS = 50;

export const API_TIMEOUT_MS = 30_000;
export const MAX_RETRIES = 3;

export const AUTO_SAVE_DELAY_MS = 1000;

export const SUPPORTED_EXPORT_FORMATS = ['txt', 'html', 'epub', 'docx'] as const;
export const SUPPORTED_THEMES = ['light', 'dark'] as const;

export const EDITOR_FONT_SIZES = [12, 14, 16, 18, 20, 24] as const;
export const DEFAULT_EDITOR_FONT_SIZE = 16;

export const SIDEBAR_MIN_WIDTH = 200;
export const SIDEBAR_MAX_WIDTH = 480;
export const SIDEBAR_DEFAULT_WIDTH = 280;

export const CHAT_PANEL_MIN_WIDTH = 300;
export const CHAT_PANEL_MAX_WIDTH = 600;
export const CHAT_PANEL_DEFAULT_WIDTH = 420;
