import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Box, Check, Download } from 'lucide-react';
import { PROJECTS } from '@/data/projects';
import { PROJECT_RENDERS } from '@/data/renders';
import type { ProjectItem, ProjectConfig } from '@/types';
import { BASE_ONLY_CONFIG } from '@/config/company';
import { useStore } from '@/store/useStore';
import { calculatePrice, formatRubles } from '@/utils/pricing';
import { openPrintableEstimate } from '@/utils/printEstimate';
import { FloorPlanArtwork } from '@/components/sections/FloorPlanArtwork';
import { ProjectArtwork } from '@/components/ui/ProjectArtwork';
import { QuickLeadForm } from '@/components/forms/QuickLeadForm';

type MediaKind = 'day' | 'evening' | 'art' | 'plan';

function baseListForProject(project: ProjectItem): string[] {
  const roofText =
    project.id === 'nord-02'
      ? 'Двускатная фальцевая крыша с высоким витражным фронтоном'
      : project.id === 'aura-04'
        ? 'Два встречных односкатных объёма крыш вокруг внутреннего двора'
        : project.id === 'vista-03'
          ? 'Три ступенчатых плоских крыши и открытая верхняя терраса'
          : 'Плоская крыша с парапетами и консольный вынос второго этажа';
  return [
    `Архитектурный объём ${project.code} площадью ${project.area} м² (${project.floors === 1 ? '1 этаж' : '2 этажа'})`,
    roofText,
    'Панорамные порталы и остекление с тонкими алюминиевыми рамами',
    'Фасадная отделка в базовом решении — натуральный дуб',
    `Проработанная планировка: ${project.bedroomsLabel ?? `${project.bedrooms} ${pluralWord(project.bedrooms)}`}, ${project.bathrooms} санузл(а) по концепции`,
  ];
}

function pluralWord(n: number): string {
  if (n === 1) return 'спальня';
  if (n >= 2 && n <= 4) return 'спальни';
  return 'спален';
}

export function ProjectPage() {
  const projectId = useStore((s) => s.projectPageId);
  const closePage = useStore((s) => s.closeProjectPage);
  const openConfigurator = useStore((s) => s.openConfigurator);
  const storeConfig = useStore((s) => s.config);
  const applyConfig = useStore((s) => s.applyConfig);

  const project = useMemo(
    () => PROJECTS.find((p) => p.id === projectId) ?? null,
    [projectId],
  );

  const [media, setMedia] = useState<MediaKind>('day');
  const [floor, setFloor] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProjectConfig | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!projectId) return;
    setMedia('day');
    setFloor(1);
    setSelectedVariant(null);
    scrollRef.current?.scrollTo({ top: 0 });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projectId, closePage]);

  useEffect(() => {
    const open = Boolean(projectId);
    const prev = document.body.style.overflow;
    if (open) document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [projectId]);

  if (!project) return null;

  const renders = PROJECT_RENDERS[project.id];
  const baseCfg: ProjectConfig = { ...BASE_ONLY_CONFIG, facade: 'oak' };
  const comfortCfg: ProjectConfig = {
    ...baseCfg,
    terrace: true,
    landscape: true,
    lighting: true,
  };
  const premiumCfg: ProjectConfig = {
    ...baseCfg,
    pool: true,
    terrace: true,
    garage: true,
    landscape: true,
    lighting: true,
  };
  const variants = [
    { name: 'Базовая', desc: 'Архитектура и панорамное остекление без доплат за опции.', cfg: baseCfg },
    { name: 'Семейная', desc: 'База + тёплая терраса, сад и вечерняя подсветка.', cfg: comfortCfg },
    { name: 'Полная', desc: 'Максимум отдыха: бассейн, гараж, терраса и ландшафт.', cfg: premiumCfg },
  ];
  const cfgForForm = selectedVariant ?? storeConfig;
  const isOurProjectCfg = selectedVariant ? true : false;

  const chooseVariantIn3D = (cfg: ProjectConfig) => {
    applyConfig({ ...cfg });
    setSelectedVariant({ ...cfg });
    closePage();
    window.setTimeout(() => openConfigurator('facade', project.id), 60);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-ivory" role="region" aria-label={`Страница проекта ${project.code}`}>
      <div ref={scrollRef} className="h-full overflow-y-auto">
        {/* Верхняя панель страницы проекта */}
        <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-obsidian/10 bg-ivory/95 px-5 backdrop-blur sm:px-8 lg:px-12">
          <button
            type="button"
            onClick={closePage}
            className="inline-flex items-center gap-2 text-xs font-semibold text-obsidian transition hover:text-coral-deep"
          >
            <ArrowLeft size={16} />
            <span>Все проекты</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="hidden font-serif text-xl text-obsidian sm:inline">{project.code}</span>
            <button
              type="button"
              onClick={() => {
                closePage();
                openConfigurator('facade', project.id);
              }}
              className="inline-flex items-center gap-2 bg-obsidian px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-coral-deep"
            >
              <Box size={14} />
              <span>Открыть в 3D</span>
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-5 pt-10 pb-24 sm:px-8 lg:px-12">
          {/* Главный блок страницы */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden bg-[#EAE6DD]">
                {media === 'day' && (
                  <img
                    src={renders.day}
                    alt={`${project.code} — вид днём`}
                    className="aspect-[3/2] w-full object-cover"
                    decoding="async"
                  />
                )}
                {media === 'evening' && (
                  <img
                    src={renders.evening}
                    alt={`${project.code} — вид вечером`}
                    className="aspect-[3/2] w-full object-cover"
                    decoding="async"
                  />
                )}
                {media === 'art' && <ProjectArtwork project={project} className="aspect-[3/2] w-full" />}
                {media === 'plan' && (
                  <div className="aspect-[3/2] w-full bg-white">
                    <FloorPlanArtwork artwork={project.artwork} floor={floor} />
                  </div>
                )}
                <span className="pointer-events-none absolute bottom-3 left-3 bg-obsidian/75 px-3 py-1.5 text-[10px] font-medium tracking-wider text-ivory uppercase backdrop-blur">
                  {media === 'day' || media === 'evening' ? 'Архитектурная визуализация проекта' : 'Схема проекта'}
                </span>
              </div>

              {/* Миниатюры галереи */}
              <div className="mt-3 grid grid-cols-4 gap-2.5" role="group" aria-label="Галерея проекта">
                {(
                  [
                    ['day', 'Экстерьер днём', renders.day],
                    ['evening', 'Экстерьер вечером', renders.evening],
                    ['art', 'Объём и стиль', null],
                    ['plan', 'План-схема', null],
                  ] as Array<[MediaKind, string, string | null]>
                ).map(([key, label, thumb]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMedia(key)}
                    aria-pressed={media === key}
                    className={`overflow-hidden border-2 text-left transition ${
                      media === key ? 'border-coral-deep' : 'border-transparent hover:border-obsidian/25'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full bg-[#EAE6DD]">
                      {thumb ? (
                        <img src={thumb} alt={label} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[#ECE9E2]">
                          {key === 'art' ? (
                            <svg viewBox="0 0 48 34" className="h-6 w-8" fill="none" stroke="#6D6258" strokeWidth="1.6" aria-hidden="true">
                              <path d="M4 16L24 5l20 11M4 16v13l20 4 20-4V16M24 5l20 11v13" strokeLinejoin="round" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 44 32" className="h-6 w-8" fill="none" stroke="#6D6258" strokeWidth="1.6" aria-hidden="true">
                              <path d="M5 4h34v24H5zM19 4v16h20M19 24H12" />
                            </svg>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="bg-white px-2 py-1.5 text-center text-[10px] font-medium text-obsidian sm:text-[11px]">
                      {label}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">
                {project.conceptLabel} · Коллекция FORMA
              </p>
              <h1 className="mt-3 font-serif text-5xl leading-none text-obsidian sm:text-6xl">{project.code}</h1>
              <p className="mt-4 text-base leading-relaxed text-obsidian/75">{project.tagline}</p>

              <div className="mt-7 flex items-baseline justify-between border-y border-obsidian/15 py-5">
                <div>
                  <p className="text-[11px] text-obsidian/50">Предварительная цена базовой комплектации</p>
                  <p className="mt-1 font-serif text-4xl text-obsidian sm:text-5xl">
                    от {formatRubles(project.basePrice)}
                  </p>
                </div>
                <p className="text-right text-xs text-obsidian/60">
                  площадь<br />
                  <strong className="text-lg text-obsidian">{project.area} м²</strong>
                </p>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-xs">
                {[
                  ['Площадь дома', `${project.area} м²`],
                  ['Этажность', project.floors === 1 ? '1 этаж' : '2 этажа'],
                  ['Спальни', project.bedroomsLabel ?? `${project.bedrooms} ${pluralWord(project.bedrooms)}`],
                  ['Санузлы', `${project.bathrooms}`],
                  ['Высота потолков', project.ceilingHeight],
                  ['Террасы в схеме', `${project.terraceArea} м²`],
                ].map(([k, v]) => (
                  <div key={k} className="border-b border-obsidian/8 pb-2.5">
                    <dt className="text-obsidian/50">{k}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-obsidian">{v}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-6 text-sm leading-[1.8] text-obsidian/80">{project.description}</p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    closePage();
                    openConfigurator('facade', project.id);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-coral-deep px-5 py-4 text-xs font-bold text-white transition hover:bg-obsidian"
                >
                  <Box size={15} />
                  Открыть проект в 3D-конфигураторе
                </button>
                <a
                  href={`#offer-${project.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollRef.current
                      ?.querySelector(`#offer-${project.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center justify-center gap-2 border border-obsidian px-5 py-4 text-xs font-semibold text-obsidian transition hover:bg-butter"
                >
                  Получить предложение
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>

          {/* Планировки этажей */}
          <section className="mt-20 border-t border-obsidian/15 pt-12" aria-labelledby="plans-title">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">Пространство</p>
                <h2 id="plans-title" className="mt-2 font-serif text-4xl text-obsidian sm:text-5xl">Планировки этажей</h2>
              </div>
              {project.floors > 1 && (
                <div className="flex border border-obsidian/15 bg-white p-1">
                  {[1, 2].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFloor(f)}
                      aria-pressed={floor === f}
                      className={`px-5 py-2 text-xs font-semibold transition ${
                        floor === f ? 'bg-obsidian text-ivory' : 'text-obsidian hover:bg-butter'
                      }`}
                    >
                      {f} этаж
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="border border-obsidian/12 bg-white lg:col-span-7">
                <FloorPlanArtwork artwork={project.artwork} floor={floor} />
              </div>
              <div className="lg:col-span-5">
                <ul className="space-y-3">
                  {project.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm leading-relaxed text-obsidian/80">
                      <Check size={16} className="mt-0.5 shrink-0 text-coral-deep" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 space-y-2 bg-butter p-5 text-xs leading-relaxed text-obsidian/80">
                  <p><strong>Участок:</strong> {project.plotAdvice}.</p>
                  <p><strong>Свет и вид:</strong> {project.orientation}.</p>
                  <p className="text-obsidian/55">Сроки проектирования и строительства уточняются после адаптации проекта и фиксируются в договоре.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Варианты комплектации */}
          <section className="mt-20 border-t border-obsidian/15 pt-12" aria-labelledby="variants-title">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">Комплектации</p>
            <h2 id="variants-title" className="mt-2 font-serif text-4xl text-obsidian sm:text-5xl">Варианты комплектации</h2>
            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
              {variants.map((v) => {
                const vp = calculatePrice(v.cfg, project.id);
                const active = selectedVariant === v.cfg || (selectedVariant && JSON.stringify(selectedVariant) === JSON.stringify(v.cfg));
                return (
                  <article key={v.name} className={`flex flex-col border bg-white p-6 ${active ? 'border-coral-deep' : 'border-obsidian/15'}`}>
                    <h3 className="font-serif text-3xl text-obsidian">{v.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-obsidian/65">{v.desc}</p>
                    <p className="mt-5 font-serif text-3xl text-obsidian">{formatRubles(vp.total)}</p>
                    <p className="mt-1 text-[11px] text-obsidian/50">≈ {formatRubles(vp.pricePerSqm)} за м² · предварительно</p>
                    <div className="mt-auto flex flex-col gap-2 pt-6">
                      <button
                        type="button"
                        onClick={() => setSelectedVariant({ ...v.cfg })}
                        className="border border-obsidian/25 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-butter"
                      >
                        Выбрать для расчёта и заявки
                      </button>
                      <button
                        type="button"
                        onClick={() => chooseVariantIn3D(v.cfg)}
                        className="bg-obsidian py-2.5 text-xs font-semibold text-ivory transition hover:bg-coral-deep"
                      >
                        Посмотреть в 3D
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Стоимость и что в неё входит + Форма */}
          <section className="mt-20 grid grid-cols-1 gap-10 border-t border-obsidian/15 pt-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">Прозрачная цена</p>
              <h2 className="mt-2 font-serif text-4xl text-obsidian">Что входит в базовую стоимость</h2>
              <ul className="mt-6 space-y-3">
                {baseListForProject(project).map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-obsidian/80">
                    <Check size={15} className="mt-1 shrink-0 text-olive" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 bg-butter p-5 text-xs leading-relaxed text-obsidian/80">
                <p className="font-bold text-obsidian">
                  {isOurProjectCfg || selectedVariant
                    ? `Выбрана для заявки конфигурация: ${formatRubles(calculatePrice(cfgForForm, project.id).total)}`
                    : `Базовая цена проекта: ${formatRubles(project.basePrice)}`}
                </p>
                <p className="mt-2">
                  Цены на сайте предварительные и зависят от участка, грунта, логистики и выбранных материалов. Окончательную смету фиксируем в договоре после адаптации проекта.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openPrintableEstimate({
                    config: cfgForForm,
                    projectId: project.id,
                    projectLabel: `${project.code} · ${project.area} м²`,
                  })
                }
                className="mt-4 inline-flex items-center gap-2 border border-obsidian px-5 py-3 text-xs font-semibold text-obsidian transition hover:bg-white"
              >
                <Download size={15} />
                Скачать расчёт с изображением (PDF)
              </button>
            </div>

            <div id={`offer-${project.id}`} className="scroll-mt-24 border border-obsidian/12 bg-[#EFECE6] p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-serif text-3xl text-obsidian sm:text-4xl">Получить индивидуальное предложение</h2>
              <p className="mt-2 mb-6 text-xs leading-relaxed text-obsidian/65 sm:text-sm">
                Менеджер подготовит расчёт с учётом вашего региона и уточнит посадку {project.code} на участок.
              </p>
              <QuickLeadForm
                projectId={project.id}
                config={cfgForForm}
                formId={`page-${project.id}`}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
