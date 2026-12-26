import { STORAGE_KEY } from '@/config/company';
import type { ProjectConfig, SavedProjectPayload } from '@/types';
import { isValidConfig, sanitizeConfig } from './pricing';

export function loadSavedConfig(): {
  config: ProjectConfig | null;
  restoredAt: string | null;
} {
  if (typeof window === 'undefined') return { config: null, restoredAt: null };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { config: null, restoredAt: null };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      window.localStorage.removeItem(STORAGE_KEY);
      return { config: null, restoredAt: null };
    }
    const payload = parsed as Partial<SavedProjectPayload>;
    if (payload.version !== 1 || !isValidConfig(payload.config)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return { config: null, restoredAt: null };
    }
    return {
      config: sanitizeConfig(payload.config),
      restoredAt: typeof payload.savedAt === 'string' ? payload.savedAt : null,
    };
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // localStorage может быть недоступен в приватном режиме — сайт продолжает работать.
    }
    return { config: null, restoredAt: null };
  }
}

export function persistConfig(config: ProjectConfig): {
  ok: boolean;
  payload: SavedProjectPayload;
  error?: string;
} {
  const payload: SavedProjectPayload = {
    version: 1,
    savedAt: new Date().toISOString(),
    projectCode: 'MONOLITH 01',
    config: sanitizeConfig(config),
  };
  try {
    if (typeof window === 'undefined') throw new Error('Нет доступа к браузеру');
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, payload };
  } catch {
    return {
      ok: false,
      payload,
      error:
        'Браузер заблокировал локальное хранилище. Скачайте расчёт в PDF — все настройки сохранятся в файле.',
    };
  }
}
