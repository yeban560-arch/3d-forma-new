import { COMPANY } from '@/config/company';
import type { LeadFormValues, ProjectConfig } from '@/types';
import { PROJECTS } from '@/data/projects';
import { buildConfigSummary, calculatePrice, formatRubles } from './pricing';

const PROJECTS_LIST = PROJECTS;
const PROJECT_CODE_AREA = Object.fromEntries(PROJECTS.map((p) => [p.code, p.area]));

export type LeadErrors = Partial<Record<keyof LeadFormValues, string>>;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatPhoneInput(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 11);
  if (!digits) return '';

  let normalized = digits;
  if (digits[0] === '8') normalized = `7${digits.slice(1)}`;
  else if (digits[0] === '9') normalized = `7${digits}`;

  if (!normalized.startsWith('7')) return raw.trimStart().slice(0, 20);

  const rest = normalized.slice(1);
  let result = '+7';
  if (rest.length > 0) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ')';
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

export function validateLead(values: LeadFormValues): LeadErrors {
  const errors: LeadErrors = {};
  const cleanName = values.name.trim().replace(/\s+/g, ' ');
  if (cleanName.length < 2) {
    errors.name = 'Укажите имя — минимум 2 символа.';
  } else if (cleanName.length > 60) {
    errors.name = 'Имя не должно быть длиннее 60 символов.';
  } else if (!/^[а-яёa-z\s-]+$/i.test(cleanName)) {
    errors.name = 'Используйте буквы, пробел или дефис.';
  }

  const phoneDigits = digitsOnly(values.phone);
  const normalizedPhone =
    phoneDigits.length === 11 && (phoneDigits[0] === '7' || phoneDigits[0] === '8')
      ? phoneDigits
      : phoneDigits.length === 10 && phoneDigits[0] === '9'
        ? `7${phoneDigits}`
        : '';
  if (!normalizedPhone) {
    errors.phone = 'Введите корректный номер, например +7 (999) 123-45-67.';
  }

  if (!values.project || values.project.trim().length < 3) {
    errors.project = 'Выберите проект из списка.';
  }

  if (!values.configuration || values.configuration.trim().length < 3) {
    errors.configuration = 'Оставьте описание выбранной конфигурации.';
  } else if (values.configuration.length > 1200) {
    errors.configuration = 'Описание конфигурации не должно быть длиннее 1200 символов.';
  }

  if (values.comment.length > 1000) {
    errors.comment = 'Комментарий не должен быть длиннее 1000 символов.';
  }

  return errors;
}

export function getTrackingContext(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const storageKey = 'axiom-forma:utm-context';
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const value = params.get(key);
      if (value) found[key] = value.slice(0, 120);
    }
    if (Object.keys(found).length > 0) {
      window.sessionStorage.setItem(storageKey, JSON.stringify(found));
      return found;
    }
    const saved = window.sessionStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved) as Record<string, string>;
  } catch {
    // Хранилище недоступно — продолжаем без UTM.
  }
  return {};
}

export function buildLeadMessage(
  values: LeadFormValues,
  config?: ProjectConfig | null,
  extraNotes?: string,
): string {
  const lines = [
    `Заявка ${COMPANY.partnership}`,
    '----------------------------------------',
    `Имя: ${values.name.trim().replace(/\s+/g, ' ')}`,
    `Телефон: ${formatPhoneInput(values.phone)}`,
    `Интересующий проект: ${values.project}`,
  ];

  lines.push(`Выбранная конфигурация: ${values.configuration.trim()}`);

  if (config) {
    const matched =
      Object.keys(PROJECT_CODE_AREA).map((code) => code).find((code) => values.project.startsWith(code)) ?? 'MONOLITH 01';
    const projectItem = PROJECTS_LIST.find((p) => p.code === matched) ?? PROJECTS_LIST[0];
    const price = calculatePrice(config, projectItem.id);
    lines.push(
      `Проект 3D-конфигурации: ${projectItem.code} (${projectItem.area} м²)`,
      `Сводка конфигуратора: ${buildConfigSummary(config)}`,
      `Предварительный расчёт: ${formatRubles(price.total)} (уточняется после проекта)`,
    );
  }

  if (extraNotes?.trim()) {
    lines.push(`Дополнительно: ${extraNotes.trim()}`);
  }

  if (values.comment.trim()) {
    lines.push(`Комментарий: ${values.comment.trim()}`);
  }

  const tracking = getTrackingContext();
  if (Object.keys(tracking).length > 0) {
    const utmLine = Object.entries(tracking)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    lines.push(`Метки источника (UTM): ${utmLine}`);
  }

  lines.push(
    '----------------------------------------',
    'Расчёт носит предварительный характер и не является публичной офертой.',
  );
  return lines.join('\n');
}
