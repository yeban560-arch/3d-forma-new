import { useState } from 'react';
import { ArrowUpRight, Box, Download, Moon, Sun } from 'lucide-react';
import { PROJECTS, pluralBedrooms } from '@/data/projects';
import { PROJECT_RENDERS } from '@/data/renders';
import { useStore } from '@/store/useStore';
import { formatRubles } from '@/utils/pricing';
import { openCatalogPdf } from '@/utils/printEstimate';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';

const ACCENT_TEXT = ['#8E442F', '#3D5047', '#3D4B5C', '#684957'];

export function Collection() {
  const openProjectPage = useStore((s) => s.openProjectPage);
  const openConfigurator = useStore((s) => s.openConfigurator);
  const showToast = useStore((s) => s.showToast);

  const [floorFilter, setFloorFilter] = useState<'all' | '1' | '2'>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | '6m' | '10m'>('all');
  const [eveningMap, setEveningMap] = useState<Record<string, boolean>>({});

  const filtered = PROJECTS.filter((p) => {
    const floorOk = floorFilter === 'all' || String(p.floors) === floorFilter;
    const priceOk =
      priceFilter === 'all' ||
      (priceFilter === '6m' ? p.basePrice <= 6_000_000 : p.basePrice <= 10_000_000);
    return floorOk && priceOk;
  });

  const handleCatalog = () => {
    openCatalogPdf();
    showToast('Каталог открыт — в окне печати выберите «Сохранить как PDF»');
  };

  return (
    <section id="projects" className="section-line bg-ivory" aria-labelledby="projects-title">
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <SectionKicker index="03" label="Каталог домов" />
            <h2
              id="projects-title"
              className="mt-6 font-serif text-5xl leading-[1.04] tracking-[-0.03em] text-obsidian sm:text-6xl lg:text-7xl"
            >
              Выберите дом, <span className="text-walnut italic">который ваш.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-sm leading-[1.8] text-obsidian/70 sm:text-[15px]">
              Четыре продуманных архитектурных проекта — от камерного дома вокруг двора до широкой виллы с консолью. Откройте страницу проекта, посмотрите планировки или настройте дом в 3D.
            </p>
            <button
              type="button"
              onClick={handleCatalog}
              className="mt-5 inline-flex items-center gap-2 border border-obsidian/25 bg-white/60 px-4 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-obsidian hover:text-ivory"
            >
              <Download size={14} />
              Скачать каталог в PDF
            </button>
          </Reveal>
        </div>

        {/* Фильтры каталога */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-obsidian/12 py-4">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Фильтр по этажности">
              {(
                [
                  ['all', 'Все проекты'],
                  ['1', '1 этаж'],
                  ['2', '2 этажа'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFloorFilter(key)}
                  aria-pressed={floorFilter === key}
                  className={`px-3.5 py-2 text-xs font-semibold transition ${
                    floorFilter === key ? 'bg-obsidian text-ivory' : 'bg-[#ECE8E0] text-obsidian hover:bg-[#E2DDD2]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Фильтр по базовому бюджету">
              {(
                [
                  ['all', 'Любой бюджет'],
                  ['6m', 'До 6 млн ₽'],
                  ['10m', 'До 10 млн ₽'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPriceFilter(key)}
                  aria-pressed={priceFilter === key}
                  className={`px-3 py-2 text-xs font-medium transition ${
                    priceFilter === key ? 'bg-coral-deep text-white' : 'text-obsidian/70 hover:bg-butter'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <span className="text-xs text-obsidian/50">
            Показано проектов: {filtered.length} из {PROJECTS.length}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 border border-obsidian/12 bg-white p-8 text-center text-sm text-obsidian/70">
            По выбранным фильтрам домов нет.{' '}
            <button
              type="button"
              onClick={() => {
                setFloorFilter('all');
                setPriceFilter('all');
              }}
              className="ml-2 font-semibold text-coral-deep underline underline-offset-4"
            >
              Показать все
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {filtered.map((project, idx) => {
              const render = PROJECT_RENDERS[project.id];
              const evening = Boolean(eveningMap[project.id]);
              const colorIndex = PROJECTS.findIndex((p) => p.id === project.id);
              const accentText = ACCENT_TEXT[colorIndex % ACCENT_TEXT.length];

              return (
                <article
                  key={project.id}
                  className="group flex h-full flex-col border border-obsidian/12 bg-white transition-shadow hover:shadow-xl"
                >
                  <div className="relative overflow-hidden bg-[#EAE6DD]">
                    <button
                      type="button"
                      onClick={() => openProjectPage(project.id)}
                      className="block w-full overflow-hidden text-left focus:outline-none"
                      aria-label={`Подробная страница проекта ${project.code}`}
                    >
                      <img
                        src={evening ? render.evening : render.day}
                        alt={`${project.code} — визуализация проекта`}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </button>
                    <span className="pointer-events-none absolute top-3 left-3 bg-obsidian/80 px-2.5 py-1 text-[9px] font-semibold tracking-[0.14em] text-ivory uppercase backdrop-blur">
                      {project.conceptLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEveningMap((m) => ({ ...m, [project.id]: !evening }))}
                      aria-label={evening ? 'Показать дневной вид на карточке' : 'Показать вечерний вид на карточке'}
                      title={evening ? 'Показать день' : 'Показать вечер'}
                      className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center bg-ivory/90 text-obsidian shadow-sm transition hover:bg-obsidian hover:text-ivory"
                    >
                      {evening ? <Sun size={14} /> : <Moon size={14} />}
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between">
                      <button
                        type="button"
                        onClick={() => openProjectPage(project.id)}
                        className="text-left font-serif text-3xl tracking-tight transition-opacity hover:opacity-75"
                        style={{ color: accentText }}
                      >
                        {project.code}
                      </button>
                      <span className="text-[10px] tracking-wider text-obsidian/40">0{idx + 1}</span>
                    </div>

                    <dl className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-obsidian/75">
                      <dt className="sr-only">Площадь</dt>
                      <dd className="font-semibold text-obsidian">{project.area} м²</dd>
                      <span className="h-3 w-px bg-obsidian/20" />
                      <dd>{project.floors === 1 ? '1 этаж' : '2 этажа'}</dd>
                      <span className="h-3 w-px bg-obsidian/20" />
                      <dd>
                        {project.bedrooms} {pluralBedrooms(project.bedrooms)}
                      </dd>
                    </dl>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-obsidian/65">
                      {project.tagline}
                    </p>

                    <div className="mt-4 border-t border-obsidian/10 pt-3.5">
                      <p className="font-serif text-3xl leading-none text-obsidian">
                        от {formatRubles(project.basePrice)}
                      </p>
                      <p className="mt-1 text-[10px] text-obsidian/50">базовая комплектация</p>
                    </div>

                    <div className="mt-auto pt-5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openProjectPage(project.id)}
                          className="inline-flex items-center justify-center gap-1 border border-obsidian/20 px-2 py-2.5 text-[11px] font-semibold text-obsidian transition hover:bg-obsidian hover:text-ivory"
                        >
                          Подробнее
                          <ArrowUpRight size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openConfigurator('facade', project.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                          style={{ backgroundColor: accentText }}
                        >
                          <Box size={12} />
                          Открыть в 3D
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
