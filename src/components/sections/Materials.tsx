import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { COMPANY } from '@/config/company';
import { useStore } from '@/store/useStore';
import { formatDelta, getFacadeInfo } from '@/utils/pricing';
import type { FacadeId } from '@/types';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';

const FACADE_NOTES: Record<FacadeId, { temp: string; grain: string }> = {
  oak: { temp: 'Тёплый медовый', grain: 'Вертикальное и панельное распределение волокон' },
  walnut: { temp: 'Глубокий шоколадный', grain: 'Плотный спокойный рисунок тёмного дерева' },
  concrete: { temp: 'Нейтральный светлый', grain: 'Мелкая минеральная пористость и швы опалубки' },
  graphite: { temp: 'Холодный графитовый', grain: 'Однородная бархатистая матовая поверхность' },
  sandstone: { temp: 'Песочно-бежевый', grain: 'Мягкие природные слои осадочного камня' },
};

function TextureCloseUp({ facadeId }: { facadeId: FacadeId }) {
  const facade = getFacadeInfo(facadeId);
  const isWood = facade.kind === 'wood';
  const isStone = facade.kind === 'stone';

  return (
    <svg viewBox="0 0 600 380" className="h-full w-full" role="img" aria-label={`Текстура материала ${facade.name}`}>
      <defs>
        <pattern id={`pattern-${facadeId}`} width={isWood ? 48 : 90} height={isWood ? 200 : 90} patternUnits="userSpaceOnUse">
          <rect width="120" height="200" fill={facade.color} />
          {isWood &&
            Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d={`M${i * 3.5} 0 Q ${i * 3.5 + (i % 3) * 2} 100 ${i * 3.5} 200`}
                fill="none"
                stroke={facadeId === 'walnut' ? '#2f1d12' : '#7c552f'}
                strokeOpacity="0.2"
                strokeWidth={i % 3 === 0 ? 1.6 : 0.8}
              />
            ))}
          {!isWood &&
            Array.from({ length: 26 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 37) % 90}
                cy={(i * 53) % 90}
                r={(i % 3) * 0.55 + 0.45}
                fill={facadeId === 'graphite' ? '#1d1f1e' : '#a59e92'}
                opacity="0.22"
              />
            ))}
          {isStone && <rect x="0" y="54" width="90" height="6" fill="#b39d7c" opacity="0.22" />}
          {isWood && <line x1="47" y1="0" x2="47" y2="200" stroke="#181816" strokeOpacity="0.35" strokeWidth="2" />}
        </pattern>
      </defs>

      <rect width="600" height="380" fill={`url(#pattern-${facadeId})`} />

      {/* Световая диагональ и тень рейки — скульптурность без лишнего декора */}
      <polygon points="0,0 220,0 0,380" fill="#ffffff" opacity="0.06" />
      <polygon points="355,0 600,0 600,380 455,380" fill="#101110" opacity="0.09" />

      <g transform="translate(40, 296)">
        <rect x="0" y="0" width="235" height="48" fill="#101110" fillOpacity="0.86" />
        <text x="16" y="21" fill="#F5F3EE" fontFamily="Manrope, Arial" fontSize="10" letterSpacing="2">
          ОБРАЗЕЦ · {FACADE_NOTES[facadeId].temp.toUpperCase()}
        </text>
        <text x="16" y="38" fill="#D5C2A2" fontFamily="Manrope, Arial" fontSize="10">
          {facade.name}
        </text>
      </g>
    </svg>
  );
}

const TECH_PRINCIPLES = [
  {
    tag: '01 / Конструктив',
    title: 'Каркас и свободный план',
    text: 'Железобетонные перекрытия и сосредоточенные вертикальные опоры позволяют не ставить несущие стены на пути к панораме. Планировка меняется по сценарию семьи — характер дома остаётся целостным.',
    metric: 'До 1,2 м',
    metricLabel: 'вынос консоли во внешнюю среду в концепции MONOLITH',
  },
  {
    tag: '02 / Световой климат',
    title: 'Глубокие откосы и порталы',
    text: 'Плоская крыша с широким свесом и консоль второго этажа работают как естественный солнечный фильтр: летом отсекают высокое полуденное солнце, зимой пропускают низкий тёплый луч в глубину гостиной.',
    metric: '3,18 м',
    metricLabel: 'высота полотна панорамного остекления первого этажа',
  },
  {
    tag: '03 / Тактильность',
    title: 'Материал на расстоянии руки',
    text: 'Там, где проходит рука — у входной двери, перил, ступеней — мы оставляем тёплое дерево. Верхние и дальние плоскости собраны так, чтобы их фактура читалась в масштабе участка, а не рябила вблизи.',
    metric: '5',
    metricLabel: 'фасадных решений с точным пересчётом разницы стоимости',
  },
];

export function Materials() {
  const [selected, setSelected] = useState<FacadeId>('oak');
  const setFacade = useStore((s) => s.setFacade);
  const openConfigurator = useStore((s) => s.openConfigurator);
  const reduceMotion = useReducedMotion();

  const current = COMPANY.pricing.facades.find((f) => f.id === selected) ?? COMPANY.pricing.facades[0];

  return (
    <section id="materials" className="section-line bg-sky-tint" aria-labelledby="materials-title">
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <Reveal>
          <SectionKicker index="05" label="Материалы и технологии" />
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <h2
              id="materials-title"
              className="font-serif text-5xl leading-[1.04] tracking-[-0.03em] text-obsidian sm:text-6xl lg:text-7xl lg:col-span-7"
            >
              Пять фактур —{' '}
              <span className="text-walnut italic">пять характеров.</span>
            </h2>
            <p className="max-w-lg text-sm leading-[1.8] text-obsidian/65 sm:text-[15px] lg:col-span-5">
              Выберите отделку ниже, чтобы рассмотреть её фактуру и разницу стоимости. Кнопка «Примерить в 3D» сразу перенесёт выбранный материал на виллу в конфигураторе.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="border-t border-obsidian/15 lg:col-span-5">
            {COMPANY.pricing.facades.map((facade, idx) => {
              const activeItem = selected === facade.id;
              return (
                <button
                  key={facade.id}
                  type="button"
                  onClick={() => setSelected(facade.id)}
                  aria-pressed={activeItem}
                  className={`flex w-full items-center gap-4 border-b border-obsidian/15 px-3 py-5 text-left transition-all sm:px-4 ${
                    activeItem ? 'bg-cobalt text-white' : 'bg-white/45 hover:bg-white/85'
                  }`}
                >
                  <span className={`font-serif text-xl ${activeItem ? 'text-champagne' : 'text-walnut'}`}>
                    0{idx + 1}
                  </span>
                  <span
                    className="h-11 w-11 shrink-0 border border-white/20 shadow-inner"
                    style={{ backgroundColor: facade.swatch }}
                    aria-hidden="true"
                  />
                  <span className="flex-1">
                    <span className={`block text-sm font-semibold sm:text-base ${activeItem ? 'text-ivory' : 'text-obsidian'}`}>
                      {facade.name}
                    </span>
                    <span className={`mt-0.5 block text-[11px] ${activeItem ? 'text-ivory/85' : 'text-obsidian/50'}`}>
                      {FACADE_NOTES[facade.id].temp}
                    </span>
                  </span>
                  <span className={`text-xs font-semibold ${activeItem ? 'text-champagne' : 'text-walnut'}`}>
                    {formatDelta(facade.priceDelta)}
                  </span>
                </button>
              );
            })}
            <p className="mt-4 text-xs leading-relaxed text-obsidian/50">
              «Включено» означает, что материал уже учтён в базовой стоимости 7 200 000 ₽. Отрицательная разница уменьшает итог.
            </p>
          </div>

          <div className="lg:col-span-7">
            <motion.div
              key={selected}
              initial={reduceMotion ? false : { opacity: 0.6, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.35 }}
              className="border border-obsidian/12 bg-[#EFEDE6]"
            >
              <div className="aspect-[600/380] w-full">
                <TextureCloseUp facadeId={selected} />
              </div>
              <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
                <div className="max-w-xl">
                  <h3 className="font-serif text-3xl text-obsidian">{current.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-obsidian/70">{current.description}</p>
                  <p className="mt-2 text-[11px] text-obsidian/50">
                    {FACADE_NOTES[selected].grain}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFacade(selected);
                    openConfigurator();
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-2 bg-obsidian px-5 py-3.5 text-xs font-semibold text-ivory transition hover:bg-walnut"
                >
                  Примерить в 3D
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
          {TECH_PRINCIPLES.map((item, idx) => {
            const bars = ['border-t-coral', 'border-t-olive', 'border-t-cobalt'];
            return (
            <Reveal key={item.tag} className={`border border-obsidian/12 border-t-4 bg-white/80 p-7 shadow-sm ${bars[idx]}`}>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-walnut uppercase">{item.tag}</p>
              <h3 className="mt-4 font-serif text-3xl text-obsidian">{item.title}</h3>
              <p className="mt-3 text-sm leading-[1.8] text-obsidian/65">{item.text}</p>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="font-serif text-4xl text-walnut">{item.metric}</span>
                <span className="max-w-[200px] text-[11px] leading-snug text-obsidian/50">
                  {item.metricLabel}
                </span>
              </div>
            </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
