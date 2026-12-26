import { COMPANY } from '@/config/company';
import { PROJECTS } from '@/data/projects';
import type { ExtraKey, ProjectConfig } from '@/types';

const FACADES = COMPANY.pricing.facades.map((f) => f.id);
const FRAMES = COMPANY.pricing.frames.map((f) => f.id);
const EXTRAS: ExtraKey[] = [
  'pool',
  'terrace',
  'garage',
  'landscape',
  'lighting',
  'solar',
  'hotTub',
  'turnkey',
];

export interface SharedConfigPayload {
  projectId: string;
  config: ProjectConfig;
}

/**
 * Компактное текстовое представление комплектации, например «0-01-1t».
 * Видно только латиница, цифры и дефис — ссылку удобно передавать в мессенджерах.
 */
export function encodeShareCode(projectId: string, config: ProjectConfig): string {
  const pIdx = Math.max(0, PROJECTS.findIndex((p) => p.id === projectId));
  const fIdx = Math.max(0, FACADES.indexOf(config.facade));
  const wIdx = Math.max(0, FRAMES.indexOf(config.frameColor));
  let mask = 0;
  EXTRAS.forEach((key, i) => {
    if (config[key]) mask |= 1 << i;
  });
  return `${pIdx.toString(36)}${fIdx.toString(36)}${wIdx.toString(36)}-${mask.toString(36)}`;
}

export function decodeShareCode(raw: string): SharedConfigPayload | null {
  const code = raw.trim().toLowerCase();
  if (!/^[0-9a-z]{3}-[0-9a-z]{1,2}$/.test(code)) return null;
  const [head, maskPart] = code.split('-');
  const pIdx = parseInt(head[0], 36);
  const fIdx = parseInt(head[1], 36);
  const wIdx = parseInt(head[2], 36);
  const mask = parseInt(maskPart, 36);
  if (
    Number.isNaN(pIdx) ||
    Number.isNaN(fIdx) ||
    Number.isNaN(wIdx) ||
    Number.isNaN(mask) ||
    pIdx < 0 ||
    pIdx >= PROJECTS.length ||
    fIdx < 0 ||
    fIdx >= FACADES.length ||
    wIdx < 0 ||
    wIdx >= FRAMES.length ||
    mask < 0 ||
    mask > 255
  ) {
    return null;
  }

  const config: ProjectConfig = {
    facade: FACADES[fIdx],
    frameColor: FRAMES[wIdx],
    pool: false,
    terrace: false,
    garage: false,
    landscape: false,
    lighting: false,
    solar: false,
    hotTub: false,
    turnkey: false,
  };
  EXTRAS.forEach((key, i) => {
    config[key] = Boolean(mask & (1 << i));
  });

  return { projectId: PROJECTS[pIdx].id, config };
}

export function parseShareFromHash(hash: string): SharedConfigPayload | null {
  const clean = hash.replace(/^#/, '');
  const params = new URLSearchParams(clean);
  const code = params.get('c');
  if (!code) return null;
  return decodeShareCode(code);
}

export function makeShareUrl(projectId: string, config: ProjectConfig, originBase?: string): string {
  const code = encodeShareCode(projectId, config);
  if (originBase) return `${originBase}#c=${code}`;
  const base = `${window.location.origin === 'null' ? '' : window.location.origin}${window.location.pathname}${window.location.search}`;
  return `${base}#c=${code}`;
}
