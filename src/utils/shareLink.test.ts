import { describe, expect, it } from 'vitest';
import { PROJECTS } from '@/data/projects';
import { BASE_ONLY_CONFIG } from '@/config/company';
import { decodeShareCode, encodeShareCode, makeShareUrl, parseShareFromHash } from './shareLink';

describe('Сохранение конфигурации по ссылке', () => {
  it('кодирует и декодирует все 4 проекта и полные комбинации опций без потерь', () => {
    for (const p of PROJECTS) {
      for (const mask of [0, 1, 5, 73, 170, 255]) {
        const config = { ...BASE_ONLY_CONFIG };
        (['pool', 'terrace', 'garage', 'landscape', 'lighting', 'solar', 'hotTub', 'turnkey'] as const).forEach(
          (key, i) => {
            config[key] = Boolean(mask & (1 << i));
          },
        );
        const code = encodeShareCode(p.id, { ...config, facade: 'walnut', frameColor: 'bronze' });
        const decoded = decodeShareCode(code);
        expect(decoded).not.toBeNull();
        expect(decoded?.projectId).toBe(p.id);
        expect(decoded?.config).toEqual({ ...config, facade: 'walnut', frameColor: 'bronze' });
      }
    }
  });

  it('отклоняет битые и небезопасные строки кода ссылки', () => {
    expect(decodeShareCode('')).toBeNull();
    expect(decodeShareCode('invalid')).toBeNull();
    expect(decodeShareCode('900-zz')).toBeNull();
    expect(decodeShareCode('090-1')).toBeNull();
    expect(decodeShareCode('<script>')).toBeNull();
  });

  it('читает код из хэша и строит ссылку с кодом', () => {
    const code = encodeShareCode('vista-03', { ...BASE_ONLY_CONFIG, pool: true });
    const fromHash = parseShareFromHash(`#c=${code}`);
    expect(fromHash?.projectId).toBe('vista-03');
    expect(fromHash?.config.pool).toBe(true);
    expect(parseShareFromHash('#projects')).toBeNull();
    expect(makeShareUrl('aura-04', BASE_ONLY_CONFIG, 'https://example.ru/')).toMatch(
      /^https:\/\/example\.ru\/#c=/,
    );
  });
});
