import { Download, Maximize2, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { BASE_ONLY_CONFIG, COMPANY, TIME_OF_DAY_PRESETS } from '@/config/company';
import type { TimeOfDay } from '@/types';
import { useStore } from '@/store/useStore';
import { AnimatedPrice } from '@/components/ui/AnimatedPrice';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';
import { FallbackIllustration } from '@/components/three/FallbackIllustration';
import {
  EXTRA_KEYS,
  formatDelta,
  formatRubles,
  calculatePrice,
  getShortExtraLabel,
} from '@/utils/pricing';
import { openPrintableEstimate } from '@/utils/printEstimate';

const EXTRA_ORDER = EXTRA_KEYS;
const TIME_ICONS: Record<TimeOfDay, typeof Sun> = {
  morning: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

export function ConfiguratorTeaser() {
  const config = useStore((s) => s.config);
  const timeOfDay = useStore((s) => s.timeOfDay);
  const setTimeOfDay = useStore((s) => s.setTimeOfDay);
  const setFacade = useStore((s) => s.setFacade);
  const toggleOption = useStore((s) => s.toggleOption);
  const applyConfig = useStore((s) => s.applyConfig);
  const openConfigurator = useStore((s) => s.openConfigurator);
  const showToast = useStore((s) => s.showToast);

  const price = calculatePrice(config);

  return (
    <section
      id="configurator"
      className="architectural-grid-light relative overflow-hidden bg-[#133B2D] text-ivory"
      aria-labelledby="teaser-title"
    >
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionKicker index="04" label="Интерактивный конфигуратор" light />
            <h2
              id="teaser-title"
              className="mt-6 max-w-3xl font-serif text-5xl leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl"
            >
              Соберите виллу{' '}
              <span className="text-champagne italic">под себя.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-sm leading-[1.8] text-ivory/65 sm:text-[15px]">
              Выберите отделку, опции и свет — комплектация и цена пересчитаются сразу. А в полноэкранном 3D-конфигураторе можно повернуть дом мышью и выбрать любой из четырёх наших проектов.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 border border-ivory/15 bg-[#151716] lg:grid-cols-12">
          {/* Слева — живая синхронизированная схема */}
          <div className="relative flex flex-col border-b border-ivory/15 bg-[#1A4A39] lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/10 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-champagne" />
                <span className="text-[10px] font-semibold tracking-[0.18em] text-ivory/75 uppercase">
                  MONOLITH 01 · Комплектация виллы
                </span>
              </div>
              <div className="flex items-center gap-1" role="group" aria-label="Свет на архитектурной схеме">
                {TIME_OF_DAY_PRESETS.map((t) => {
                  const Icon = TIME_ICONS[t.id];
                  const active = timeOfDay === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTimeOfDay(t.id)}
                      aria-pressed={active}
                      title={t.label}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] transition ${
                        active ? 'bg-champagne text-obsidian' : 'text-ivory/65 hover:text-ivory'
                      }`}
                    >
                      <Icon size={13} />
                      <span className="hidden sm:inline">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="aspect-[1100/720] w-full">
              <FallbackIllustration config={config} timeOfDay={timeOfDay} caption="MONOLITH 01 · СХЕМА КОМПЛЕКТАЦИИ" />
            </div>

            <div className="flex flex-col items-start justify-between gap-3 border-t border-ivory/10 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-[11px] leading-relaxed text-ivory/45">
                В 3D-режиме на весь экран можно вращать дом и смотреть, как меняются фасад, бассейн, гараж и сад.
              </p>
              <button
                type="button"
                onClick={() => openConfigurator("facade", "monolith-01")}
                className="inline-flex shrink-0 items-center gap-2 border border-champagne/60 px-4 py-2 text-xs font-semibold text-champagne transition hover:bg-champagne hover:text-obsidian"
              >
                <Maximize2 size={14} />
                Открыть 3D
              </button>
            </div>
          </div>

          {/* Справа — быстрые настройки */}
          <div className="p-5 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.16em] text-ivory/55 uppercase">
                <span>Фасад</span>
                <span className="text-champagne">Разница указана к базе</span>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2" role="group" aria-label="Быстрый выбор фасада">
                {COMPANY.pricing.facades.map((facade) => {
                  const active = config.facade === facade.id;
                  return (
                    <button
                      key={facade.id}
                      type="button"
                      onClick={() => setFacade(facade.id)}
                      aria-pressed={active}
                      aria-label={`Фасад ${facade.name}`}
                      title={`${facade.name} (${formatDelta(facade.priceDelta)})`}
                      className={`group flex flex-col items-center gap-2 border py-2.5 text-center transition ${
                        active
                          ? 'border-champagne bg-champagne/10'
                          : 'border-ivory/15 hover:border-ivory/40'
                      }`}
                    >
                      <span
                        className={`h-8 w-8 rounded-full border-2 ${active ? 'border-champagne' : 'border-transparent'}`}
                        style={{ backgroundColor: facade.swatch }}
                      />
                      <span className={`text-[9px] ${active ? 'text-champagne' : 'text-ivory/65'}`}>
                        {facade.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-ivory/55 uppercase">
                Опции строительства и территории
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXTRA_ORDER.map((key) => {
                  const option = COMPANY.pricing.options[key];
                  const active = config[key];
                  const shortLabel = getShortExtraLabel(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleOption(key)}
                      aria-pressed={active}
                        title={option.hint}
                        className={`flex items-center gap-2 border px-3 py-2 text-xs transition ${
                        active
                          ? 'border-champagne bg-champagne text-obsidian font-semibold'
                          : 'border-ivory/20 bg-transparent text-ivory/70 hover:border-ivory/50 hover:text-ivory'
                      }`}
                    >
                      <span>{active ? '−' : '+'}</span>
                      <span>{shortLabel}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => applyConfig({ ...BASE_ONLY_CONFIG })}
                className="mt-3 text-[11px] text-ivory/45 underline decoration-ivory/25 underline-offset-4 transition hover:text-ivory"
              >
                Сбросить дополнения до базы за 7 200 000 ₽
              </button>
            </div>

            <div className="mt-7 border-t border-ivory/15 pt-5">
              <p className="text-xs text-ivory/55">Предварительная стоимость комплектации</p>
              <p className="mt-1 font-serif text-4xl text-champagne sm:text-5xl">
                <AnimatedPrice value={price.total} />
              </p>
              <p className="mt-2 text-[11px] text-ivory/50">
                База {formatRubles(price.basePrice)} · {formatRubles(price.pricePerSqm)} за м²
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openConfigurator("facade", "monolith-01")}
                  className="flex flex-1 items-center justify-center gap-2 bg-champagne px-5 py-3.5 text-xs font-bold text-obsidian transition hover:bg-ivory"
                >
                  <Maximize2 size={15} />
                  Открыть 3D-конфигуратор
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openPrintableEstimate({ config, projectLabel: 'MONOLITH 01 · 180 м²' });
                    showToast('Печатная страница открыта — выберите сохранение в PDF');
                  }}
                  className="inline-flex items-center justify-center gap-2 border border-ivory/30 px-4 py-3.5 text-xs font-semibold text-ivory transition hover:bg-ivory hover:text-obsidian"
                >
                  <Download size={14} />
                  Скачать расчёт
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
