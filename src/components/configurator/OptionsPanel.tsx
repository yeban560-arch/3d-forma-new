import { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { PROJECTS, pluralBedrooms } from '@/data/projects';
import { useStore } from '@/store/useStore';
import type { ExtraKey } from '@/types';
import { formatDelta, formatRubles, getExtraLabel } from '@/utils/pricing';

type PanelTab = 'model' | 'facade' | 'windows' | 'extras';

const MAIN_EXTRAS: ExtraKey[] = ['pool', 'terrace', 'garage', 'landscape', 'lighting'];
const PREMIUM_EXTRAS: ExtraKey[] = ['solar', 'hotTub', 'turnkey'];

export function OptionsPanel({ idPrefix }: { idPrefix: string }) {
  const [tab, setTab] = useState<PanelTab>('model');
  const [showIncludes, setShowIncludes] = useState(true);

  const config = useStore((s) => s.config);
  const activeProjectId = useStore((s) => s.activeProjectId);
  const setActiveProject = useStore((s) => s.setActiveProject);
  const setFacade = useStore((s) => s.setFacade);
  const setFrameColor = useStore((s) => s.setFrameColor);
  const toggleOption = useStore((s) => s.toggleOption);
  const setBaseOnly = useStore((s) => s.setBaseOnlyConfig);

  const project = PROJECTS.find((p) => p.id === activeProjectId) ?? PROJECTS[0];
  const activeExtrasCount =
    MAIN_EXTRAS.filter((k) => config[k]).length + PREMIUM_EXTRAS.filter((k) => config[k]).length;

  const renderToggle = (key: ExtraKey) => {
    const option = COMPANY.pricing.options[key];
    const enabled = config[key];
    const label = getExtraLabel(key);
    return (
      <div key={key} className="py-3">
        <label htmlFor={`${idPrefix}-toggle-${key}`} className="flex cursor-pointer items-center justify-between gap-3">
          <span className="flex-1">
            <span className="block text-[13px] font-semibold text-obsidian">{label}</span>
            <span className="mt-0.5 block text-[11px] font-semibold text-walnut">+{formatRubles(option.price)}</span>
          </span>
          <input
            id={`${idPrefix}-toggle-${key}`}
            type="checkbox"
            checked={enabled}
            onChange={() => toggleOption(key)}
            aria-label={label}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`relative flex h-6 w-11 shrink-0 items-center rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-walnut ${
              enabled ? 'bg-coral-deep' : 'bg-obsidian/20'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </label>
        <p className="mt-1 text-[11px] leading-snug text-obsidian/55">{option.hint}</p>
      </div>
    );
  };

  return (
    <div>
      {/* Навигация по разделам конфигуратора */}
      <div className="sticky top-0 z-10 grid grid-cols-4 gap-1 border-b border-obsidian/10 bg-ivory px-3 pt-2 pb-2" role="tablist" aria-label="Разделы конфигуратора">
        {(
          [
            ['model', 'Модель'],
            ['facade', 'Фасад'],
            ['windows', 'Окна'],
            ['extras', activeExtrasCount ? `Опции (${activeExtrasCount})` : 'Опции'],
          ] as Array<[PanelTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`py-2 text-[11px] font-semibold transition sm:text-xs ${
              tab === key ? 'bg-obsidian text-ivory' : 'text-obsidian/70 hover:bg-butter'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="px-5 py-5 sm:px-6">
        {tab === 'model' && (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-walnut uppercase">Шаг 1 · Архитектура</p>
              <h3 className="mt-1 font-serif text-2xl text-obsidian">Выберите модель дома</h3>
              <div className="mt-3 space-y-2">
                {PROJECTS.map((item) => {
                  const active = item.id === project.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveProject(item.id)}
                      aria-pressed={active}
                      className={`w-full border px-3.5 py-3 text-left transition ${
                        active
                          ? 'border-obsidian bg-obsidian text-ivory'
                          : 'border-obsidian/12 bg-white text-obsidian hover:border-obsidian/35'
                      }`}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-bold">{item.code}</span>
                        <span className={`text-xs font-semibold ${active ? 'text-champagne' : 'text-walnut'}`}>
                          от {formatRubles(item.basePrice)}
                        </span>
                      </div>
                      <p className={`mt-1 text-[11px] ${active ? 'text-ivory/70' : 'text-obsidian/55'}`}>
                        {item.area} м² · {item.floors === 1 ? '1 этаж' : '2 этажа'} · {item.bedrooms} {pluralBedrooms(item.bedrooms)}
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-obsidian/65">{project.tagline}</p>
            </div>

            <dl className="grid grid-cols-3 border border-obsidian/12 bg-white text-center text-[11px]">
              <div className="border-r border-obsidian/10 p-2.5">
                <dt className="text-obsidian/45">Площадь</dt>
                <dd className="mt-1 font-bold text-obsidian">{project.area} м²</dd>
              </div>
              <div className="border-r border-obsidian/10 p-2.5">
                <dt className="text-obsidian/45">Этажность</dt>
                <dd className="mt-1 font-bold text-obsidian">{project.floors === 1 ? '1 этаж' : '2 этажа'}</dd>
              </div>
              <div className="p-2.5">
                <dt className="text-obsidian/45">Высота</dt>
                <dd className="mt-1 font-bold text-obsidian">{project.ceilingHeight}</dd>
              </div>
            </dl>

            <section className="border-t border-obsidian/12 pt-4">
              <button
                type="button"
                onClick={() => setShowIncludes((v) => !v)}
                aria-expanded={showIncludes}
                className="flex w-full items-center justify-between text-left text-xs font-semibold text-obsidian"
              >
                <span className="flex items-center gap-2">
                  <Info size={14} className="text-walnut" />
                  База проекта · {formatRubles(project.basePrice)}
                </span>
                <span className="text-[11px] text-walnut">{showIncludes ? 'Скрыть' : 'Показать'}</span>
              </button>
              {showIncludes && (
                <ul className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-obsidian/65">
                  {[
                    `Архитектура и конструктив дома ${project.code} площадью ${project.area} м²`,
                    project.id === 'nord-02'
                      ? 'Двускатная фальцевая крыша с витражным фронтоном'
                      : project.id === 'aura-04'
                        ? 'Два односкатных объёма крыш вокруг внутреннего двора'
                        : project.id === 'vista-03'
                          ? 'Каскадные плоские крыши и видовая терраса на крыше'
                          : 'Консольный второй этаж и плоская крыша с парапетом',
                    'Панорамное остекление с алюминиевыми рамами',
                    'Фасад в базовом материале — натуральный дуб',
                    `Планировка: ${project.bedroomsLabel ?? `${project.bedrooms} ${pluralBedrooms(project.bedrooms)}`}`,
                  ].map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-walnut" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={setBaseOnly}
                className="mt-4 w-full border border-obsidian/25 px-3 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-obsidian hover:text-ivory"
              >
                Только база проекта · {formatRubles(project.basePrice)}
              </button>
            </section>
          </div>
        )}

        {tab === 'facade' && (
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-walnut uppercase">Шаг 2 · Материалы</p>
            <h3 className="mt-1 mb-3 font-serif text-2xl text-obsidian">Фасадное покрытие</h3>
            <p className="mb-4 text-xs leading-relaxed text-obsidian/60">
              В базе уже включён натуральный дуб — поэтому цена меняется на точную разницу материалов.
            </p>
            <div className="space-y-2">
              {COMPANY.pricing.facades.map((facade) => {
                const active = config.facade === facade.id;
                const isWood = facade.kind === 'wood';
                return (
                  <button
                    key={facade.id}
                    type="button"
                    onClick={() => setFacade(facade.id)}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-3 border px-3 py-3 text-left transition ${
                      active
                        ? 'border-obsidian bg-obsidian text-ivory'
                        : 'border-obsidian/12 bg-white text-obsidian hover:border-obsidian/35'
                    }`}
                  >
                    <span
                      className="h-11 w-11 shrink-0 border border-black/10"
                      style={{
                        backgroundColor: facade.swatch,
                        backgroundImage: isWood
                          ? 'repeating-linear-gradient(90deg, rgba(25,15,5,0.14) 0px, rgba(25,15,5,0.14) 1px, transparent 1px, transparent 4px)'
                          : undefined,
                      }}
                      aria-hidden="true"
                    />
                    <span className="flex-1">
                      <span className={`block text-[13px] font-semibold ${active ? 'text-ivory' : 'text-obsidian'}`}>
                        {facade.name}
                      </span>
                      <span className={`block text-[10px] ${active ? 'text-champagne' : 'text-obsidian/50'}`}>
                        {facade.kind === 'wood' ? 'Натуральная фактура дерева' : facade.kind === 'stone' ? 'Минеральная слоистая фактура' : 'Монолитная матовая фактура'}
                      </span>
                    </span>
                    <span className={`text-xs font-semibold ${active ? 'text-champagne' : 'text-walnut'}`}>
                      {formatDelta(facade.priceDelta)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'windows' && (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-walnut uppercase">Шаг 3 · Свет</p>
              <h3 className="mt-1 font-serif text-2xl text-obsidian">Окна, рамы и порталы</h3>
              <p className="mt-2 text-xs leading-relaxed text-obsidian/65">
                Выберите оттенок алюминиевого профиля — рамы на всех окнах и балконных ограждениях сразу поменяют цвет в 3D. Изменение цвета рам уже учтено и не добавляет доплату.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Цвет оконных рам">
              {COMPANY.pricing.frames.map((frame) => {
                const active = config.frameColor === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setFrameColor(frame.id)}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-2 border px-2 py-3.5 text-xs font-semibold transition ${
                      active ? 'border-obsidian bg-obsidian text-ivory' : 'border-obsidian/15 bg-white text-obsidian hover:border-obsidian/40'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                        active ? 'border-champagne' : 'border-black/15'
                      }`}
                      style={{ backgroundColor: frame.swatch }}
                    >
                      {active && <Check size={14} className={frame.id === 'white' ? 'text-obsidian' : 'text-champagne'} />}
                    </span>
                    <span>{frame.name}</span>
                    <span className={`text-[10px] font-normal ${active ? 'text-ivory/60' : 'text-obsidian/45'}`}>в базе</span>
                  </button>
                );
              })}
            </div>

            <div className="border border-obsidian/12 bg-white p-4">
              <p className="text-xs font-semibold text-obsidian">Панорамное остекление в проекте {project.code}</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-obsidian/70">
                <li>• Тонкие алюминиевые профили — чёрные, белые или бронзовые (выбор выше).</li>
                <li>• Стеклянные ограждения балконов и террас без массивных стоек.</li>
                <li>
                  {project.id === 'nord-02'
                    ? '• Витражный фронтон до конька крыши — характерная черта NORD.'
                    : project.id === 'aura-04'
                      ? '• Панорамные раздвижные порталы выходят из спален и гостиной во внутренний двор.'
                      : '• Раздвижные панорамные порталы связывают гостиную с террасой.'}
                </li>
              </ul>
            </div>
          </div>
        )}

        {tab === 'extras' && (
          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-walnut uppercase">Шаг 4 · Комплектация</p>
              <h3 className="mt-1 font-serif text-2xl text-obsidian">Дополнительные опции</h3>
              <p className="mt-2 text-xs leading-relaxed text-obsidian/60">
                Все дополнения берутся из единого каталога комплектаций — вы видите объект на доме сразу.
              </p>
            </div>

            <div className="divide-y divide-obsidian/10 border-y border-obsidian/12">
              {MAIN_EXTRAS.map(renderToggle)}
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-obsidian/65 uppercase">
                Энергия, вода и интерьер
              </p>
              <div className="divide-y divide-obsidian/10 border-b border-obsidian/12">
                {PREMIUM_EXTRAS.map(renderToggle)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
