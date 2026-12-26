import { BASE_ONLY_CONFIG, COMPANY, DEFAULT_PROJECT_CONFIG } from '@/config/company';
import { PROJECTS } from '@/data/projects';
import type {
  ExtraKey,
  FacadeId,
  FrameColorId,
  PriceBreakdown,
  ProjectConfig,
} from '@/types';

export const EXTRA_KEYS: ExtraKey[] = [
  'pool',
  'terrace',
  'garage',
  'landscape',
  'lighting',
  'solar',
  'hotTub',
  'turnkey',
];

const FACADE_IDS = COMPANY.pricing.facades.map((item) => item.id) as FacadeId[];
const FRAME_IDS = COMPANY.pricing.frames.map((item) => item.id) as FrameColorId[];

export function isValidConfig(input: unknown): input is ProjectConfig {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const candidate = input as Record<string, unknown>;
  const facadeValid =
    typeof candidate.facade === 'string' &&
    (FACADE_IDS as string[]).includes(candidate.facade);
  const frameValid =
    typeof candidate.frameColor === 'string' &&
    (FRAME_IDS as string[]).includes(candidate.frameColor);
  const booleansValid = EXTRA_KEYS.every(
    (key) => typeof candidate[key] === 'boolean',
  );
  return facadeValid && frameValid && booleansValid;
}

export function sanitizeConfig(input: unknown): ProjectConfig {
  if (!isValidConfig(input)) return { ...DEFAULT_PROJECT_CONFIG };
  return {
    facade: input.facade,
    frameColor: input.frameColor,
    pool: input.pool,
    terrace: input.terrace,
    garage: input.garage,
    landscape: input.landscape,
    lighting: input.lighting,
    solar: input.solar,
    hotTub: input.hotTub,
    turnkey: input.turnkey,
  };
}

export function getFacadeInfo(id: FacadeId) {
  return (
    COMPANY.pricing.facades.find((item) => item.id === id) ??
    COMPANY.pricing.facades[0]
  );
}

export function getFrameInfo(id: FrameColorId) {
  return (
    COMPANY.pricing.frames.find((item) => item.id === id) ??
    COMPANY.pricing.frames[0]
  );
}

export function getProjectForId(projectId?: string) {
  return PROJECTS.find((item) => item.id === projectId) ?? PROJECTS[0];
}

export function calculatePrice(config: ProjectConfig, projectId = 'monolith-01'): PriceBreakdown {
  const safe = sanitizeConfig(config);
  const { pricing } = COMPANY;
  const project = getProjectForId(projectId);
  const facadeDelta = getFacadeInfo(safe.facade).priceDelta;

  const options = {
    pool: 0,
    terrace: 0,
    garage: 0,
    landscape: 0,
    lighting: 0,
    solar: 0,
    hotTub: 0,
    turnkey: 0,
  } as Record<ExtraKey, number>;

  for (const key of EXTRA_KEYS) {
    options[key] = safe[key] ? pricing.options[key].price : 0;
  }

  const extrasTotal = EXTRA_KEYS.reduce((sum, key) => sum + options[key], 0);

  const basePrice = project.basePrice;
  const total = basePrice + facadeDelta + extrasTotal;
  const area = project.area;
  const pricePerSqm = Math.round(total / area);

  return {
    basePrice,
    facadeDelta,
    options,
    extrasTotal,
    total,
    area,
    pricePerSqm,
  };
}

export function formatRubles(value: number): string {
  const rounded = Math.round(value);
  const formatted = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return `${rounded < 0 ? '−' : ''}${formatted} ₽`;
}

export function formatDelta(value: number): string {
  if (value === 0) return 'включено';
  return value > 0 ? `+${formatRubles(value)}` : formatRubles(value);
}

export function getExtraLabel(key: ExtraKey): string {
  return COMPANY.pricing.options[key].label;
}

export function getShortExtraLabel(key: ExtraKey): string {
  switch (key) {
    case 'landscape':
      return 'Ландшафт';
    case 'lighting':
      return 'Подсветка';
    case 'hotTub':
      return 'Купель';
    case 'turnkey':
      return 'Отделка';
    default:
      return COMPANY.pricing.options[key].label;
  }
}

export interface PaymentPlan {
  downPayment: number;
  loanAmount: number;
  monthlyPayment: number;
  months: number;
  annualRate: number;
  downPercent: number;
  years: number;
}

/**
 * Расчёт ежемесячного аннуитетного платежа.
 * Все входные параметры ограничиваются безопасными диапазонами.
 */
export function calculateMonthlyPayment(
  totalPrice: number,
  downPercent = 20,
  years = 15,
  annualRate = 14.5,
): PaymentPlan {
  const total = Math.max(0, Math.round(totalPrice));
  const safeDownPct = Math.min(100, Math.max(0, downPercent));
  const safeYears = Math.min(30, Math.max(1, Math.round(years)));
  const safeRate = Math.min(60, Math.max(0, annualRate));

  const downPayment = Math.round((total * safeDownPct) / 100);
  const loanAmount = Math.max(0, total - downPayment);
  const months = safeYears * 12;
  const monthlyRate = safeRate / 1200;

  let monthlyPayment = 0;
  if (loanAmount === 0 || months === 0) {
    monthlyPayment = 0;
  } else if (monthlyRate === 0) {
    monthlyPayment = Math.round(loanAmount / months);
  } else {
    monthlyPayment = Math.round(
      (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months)),
    );
  }

  return {
    downPayment,
    loanAmount,
    monthlyPayment,
    months,
    annualRate: safeRate,
    downPercent: safeDownPct,
    years: safeYears,
  };
}

export function buildConfigSummary(config: ProjectConfig): string {
  const safe = sanitizeConfig(config);
  const facade = getFacadeInfo(safe.facade).name;
  const frame = getFrameInfo(safe.frameColor).name;
  const selectedExtras = EXTRA_KEYS.filter((key) => safe[key]).map(getShortExtraLabel);
  const excludedExtras = EXTRA_KEYS.filter((key) => !safe[key]).map(getShortExtraLabel);

  return [
    `Фасад: ${facade}`,
    `Рамы: ${frame}`,
    selectedExtras.length
      ? `Дополнительно включено: ${selectedExtras.join(', ')}`
      : 'Дополнительные опции отключены',
    excludedExtras.length ? `Не включено: ${excludedExtras.join(', ')}` : null,
  ]
    .filter(Boolean)
    .join('. ');
}

export { BASE_ONLY_CONFIG };
