import { describe, expect, it } from 'vitest';
import { BASE_ONLY_CONFIG, COMPANY, DEFAULT_PROJECT_CONFIG } from '@/config/company';
import { PROJECTS } from '@/data/projects';
import type { ExtraKey, ProjectConfig } from '@/types';
import {
  EXTRA_KEYS,
  buildConfigSummary,
  calculateMonthlyPayment,
  calculatePrice,
  formatDelta,
  formatRubles,
  isValidConfig,
  sanitizeConfig,
} from './pricing';

const allExtrasKeys: ExtraKey[] = EXTRA_KEYS;

describe('Калькулятор стоимости MONOLITH 01', () => {
  it('считает базовую стоимость ровно 7 200 000 ₽ без дополнительных опций', () => {
    const result = calculatePrice(BASE_ONLY_CONFIG);
    expect(result.basePrice).toBe(7_200_000);
    expect(result.extrasTotal).toBe(0);
    expect(result.facadeDelta).toBe(0);
    expect(result.total).toBe(7_200_000);
  });

  it.each([
    ['pool', 890_000],
    ['terrace', 450_000],
    ['garage', 750_000],
    ['landscape', 240_000],
    ['lighting', 120_000],
    ['solar', 1_250_000],
    ['hotTub', 980_000],
    ['turnkey', 2_900_000],
  ] as const)('добавляет опцию %s ровно на %i ₽', (key, price) => {
    const config: ProjectConfig = { ...BASE_ONLY_CONFIG, [key]: true };
    expect(calculatePrice(config).total).toBe(7_200_000 + price);
    expect(calculatePrice(config).options[key]).toBe(price);
  });

  it('суммирует одновременно включённые опции без двойного учёта', () => {
    const result = calculatePrice(DEFAULT_PROJECT_CONFIG);
    // 890 000 + 450 000 + 750 000 + 240 000 + 120 000 = 2 450 000
    expect(result.extrasTotal).toBe(2_450_000);
    expect(result.total).toBe(9_650_000);
  });

  it('по умолчанию коммерческие опции «солнечная станция», «купель» и «отделка» выключены', () => {
    expect(DEFAULT_PROJECT_CONFIG.solar).toBe(false);
    expect(DEFAULT_PROJECT_CONFIG.hotTub).toBe(false);
    expect(DEFAULT_PROJECT_CONFIG.turnkey).toBe(false);
  });

  it('учитывает отрицательную и положительную разницу фасадных материалов', () => {
    expect(calculatePrice({ ...BASE_ONLY_CONFIG, facade: 'oak' }).total).toBe(7_200_000);
    expect(calculatePrice({ ...BASE_ONLY_CONFIG, facade: 'walnut' }).total).toBe(7_380_000);
    expect(calculatePrice({ ...BASE_ONLY_CONFIG, facade: 'concrete' }).total).toBe(6_960_000);
    expect(calculatePrice({ ...BASE_ONLY_CONFIG, facade: 'graphite' }).total).toBe(7_040_000);
    expect(calculatePrice({ ...BASE_ONLY_CONFIG, facade: 'sandstone' }).total).toBe(7_520_000);
  });

  it('не меняет стоимость при смене цвета рам, но сохраняет его в конфигурации', () => {
    const a = calculatePrice({ ...BASE_ONLY_CONFIG, frameColor: 'black' });
    const b = calculatePrice({ ...BASE_ONLY_CONFIG, frameColor: 'bronze' });
    expect(a.total).toBe(b.total);
  });

  it('считает стоимость квадратного метра исходя из 180 м²', () => {
    const result = calculatePrice(BASE_ONLY_CONFIG);
    expect(result.area).toBe(180);
    expect(result.pricePerSqm).toBe(Math.round(7_200_000 / 180));
    expect(result.pricePerSqm).toBe(40_000);
  });

  it('для любой допустимой конфигурации выполняется итоговое тождество', () => {
    for (const facade of COMPANY.pricing.facades) {
      for (let mask = 0; mask < 1 << allExtrasKeys.length; mask += 1) {
        const config: ProjectConfig = {
          ...BASE_ONLY_CONFIG,
          facade: facade.id,
        };
        allExtrasKeys.forEach((key, index) => {
          config[key] = Boolean(mask & (1 << index));
        });
        const result = calculatePrice(config);
        const expectedOptions = allExtrasKeys.reduce(
          (sum, key) =>
            sum + (config[key] ? COMPANY.pricing.options[key].price : 0),
          0,
        );
        expect(result.extrasTotal).toBe(expectedOptions);
        expect(result.total).toBe(7_200_000 + facade.priceDelta + expectedOptions);
      }
    }
  });
});

describe('Форматирование и проверка данных конфигуратора', () => {
  it('форматирует рубли по-русски с разрядами', () => {
    expect(formatRubles(7_200_000)).toMatch(/7[\s\u00a0\u202f]200[\s\u00a0\u202f]000 ₽/);
    expect(formatRubles(-240_000)).toContain('−');
  });

  it('форматирует разницу фасада читаемо', () => {
    expect(formatDelta(0)).toBe('включено');
    expect(formatDelta(180_000)).toContain('+');
    expect(formatDelta(-240_000)).toContain('−');
  });

  it('отклоняет повреждённые или поддельные данные', () => {
    expect(isValidConfig(null)).toBe(false);
    expect(isValidConfig('oak')).toBe(false);
    expect(isValidConfig({ ...DEFAULT_PROJECT_CONFIG, pool: 'yes' })).toBe(false);
    expect(isValidConfig({ ...DEFAULT_PROJECT_CONFIG, facade: 'gold' })).toBe(false);
    expect(isValidConfig({ ...DEFAULT_PROJECT_CONFIG, lighting: undefined })).toBe(false);
  });

  it('возвращает конфигурацию по умолчанию при повреждённой записи', () => {
    expect(sanitizeConfig({ pool: true })).toEqual(DEFAULT_PROJECT_CONFIG);
  });

  it('очищает лишние поля из сохранённого объекта', () => {
    const cleaned = sanitizeConfig({
      ...DEFAULT_PROJECT_CONFIG,
      injectedField: '<script>alert(1)</script>',
    });
    expect('injectedField' in cleaned).toBe(false);
    expect(Object.keys(cleaned).sort()).toEqual(
      Object.keys(DEFAULT_PROJECT_CONFIG).sort(),
    );
  });

  it('собирает человекочитаемое описание комплектации', () => {
    const summary = buildConfigSummary(BASE_ONLY_CONFIG);
    expect(summary).toContain('Натуральный дуб');
    expect(summary).toContain('Не включено');
    const withTub = buildConfigSummary({ ...BASE_ONLY_CONFIG, hotTub: true });
    expect(withTub).toContain('Купель');
  });
});

describe('Калькулятор ежемесячного платежа', () => {
  it('при ставке 0% делит сумму кредита ровно на число месяцев', () => {
    const plan = calculateMonthlyPayment(10_000_000, 20, 10, 0);
    expect(plan.downPayment).toBe(2_000_000);
    expect(plan.loanAmount).toBe(8_000_000);
    expect(plan.monthlyPayment).toBe(Math.round(8_000_000 / 120));
  });

  it('при взносе 100% платёж равен нулю', () => {
    const plan = calculateMonthlyPayment(7_200_000, 100, 5, 15);
    expect(plan.loanAmount).toBe(0);
    expect(plan.monthlyPayment).toBe(0);
  });

  it('чем выше ставка, тем выше ежемесячный платёж', () => {
    const low = calculateMonthlyPayment(10_000_000, 20, 15, 8).monthlyPayment;
    const high = calculateMonthlyPayment(10_000_000, 20, 15, 20).monthlyPayment;
    expect(high).toBeGreaterThan(low);
  });

  it('при отрицательных входных данных не возвращает отрицательную цену или платёж', () => {
    const plan = calculateMonthlyPayment(-500, -10, -2, -5);
    expect(plan.loanAmount).toBe(0);
    expect(plan.monthlyPayment).toBe(0);
  });
});

describe('Все 4 проекта доступны в 3D и имеют собственную площадь и базовую цену', () => {
  it('каждый проект каталога помечен как доступный в 3D', () => {
    expect(PROJECTS).toHaveLength(4);
    for (const project of PROJECTS) {
      expect(project.has3D).toBe(true);
      expect(project.basePrice).toBe(project.area * 40_000);
    }
  });

  it('считает базовую цену выбранного проекта без изменения базы MONOLITH 01', () => {
    expect(calculatePrice(BASE_ONLY_CONFIG, 'monolith-01').total).toBe(7_200_000);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'monolith-01').area).toBe(180);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'nord-02').total).toBe(4_800_000);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'nord-02').area).toBe(120);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'vista-03').total).toBe(9_600_000);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'vista-03').area).toBe(240);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'aura-04').total).toBe(3_800_000);
    expect(calculatePrice(BASE_ONLY_CONFIG, 'aura-04').area).toBe(95);
  });

  it('суммирует опции поверх базы другого проекта, например бассейн для NORD 02', () => {
    const res = calculatePrice({ ...BASE_ONLY_CONFIG, pool: true }, 'nord-02');
    expect(res.total).toBe(4_800_000 + 890_000);
    expect(res.area).toBe(120);
  });
});
