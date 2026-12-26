import { Suspense, lazy, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Hand,
  Layers,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { CAMERA_PRESETS } from '@/config/company';
import { useStore } from '@/store/useStore';
import { useInView, usePageVisible } from '@/hooks/useEnvironment';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { FallbackIllustration } from '@/components/three/FallbackIllustration';

const LazyVillaCanvas = lazy(() =>
  import('@/components/three/VillaCanvas').then((mod) => ({ default: mod.VillaCanvas })),
);

const HERO_LINES = ['Архитектура,', 'в которой хочется', 'жить.'];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, '100px');
  const pageVisible = usePageVisible();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const reduceMotion = useReducedMotion();

  const config = useStore((s) => s.config);
  const prefer2D = useStore((s) => s.prefer2D);
  const cameraPreset = useStore((s) => s.cameraPreset);
  const presetNonce = useStore((s) => s.presetNonce);
  const zoomEvent = useStore((s) => s.zoomEvent);
  const configuratorOpen = useStore((s) => s.isConfiguratorOpen);
  const projectModalOpen = useStore((s) => s.projectPageId !== null || s.howWeWorkOpen);

  const setCameraPreset = useStore((s) => s.setCameraPreset);
  const resetCamera = useStore((s) => s.resetCamera);
  const requestZoom = useStore((s) => s.requestZoom);
  const togglePrefer2D = useStore((s) => s.togglePrefer2D);
  const openConfigurator = useStore((s) => s.openConfigurator);

  const [touchRotate, setTouchRotate] = useState(true);
  const sceneActive = inView && pageVisible && !configuratorOpen && !projectModalOpen;

  const toolBtn =
    'flex h-10 w-10 items-center justify-center border border-obsidian/15 bg-ivory/92 text-obsidian shadow-sm backdrop-blur transition hover:bg-obsidian hover:text-ivory';
  const toolBtnDark =
    'flex h-10 w-10 items-center justify-center border border-obsidian bg-obsidian text-ivory shadow-sm transition hover:bg-walnut';

  return (
    <section
      id="top"
      ref={sectionRef}
      className="architectural-grid relative overflow-hidden bg-ivory"
      aria-label="MONOLITH 01 — главный экран"
    >
      <div className="relative flex flex-col lg:min-h-[calc(100svh-78px)]">
        {/* 3D-сцена: под текстом в потоке на телефоне, справа на широком экране */}
        <div className="relative order-2 mx-auto mt-2 h-[46svh] min-h-[320px] w-full sm:h-[50svh] lg:absolute lg:top-[66px] lg:right-0 lg:bottom-[-10px] lg:mt-0 lg:h-auto lg:min-h-0 lg:w-[63%]">
          <Suspense
            fallback={<FallbackIllustration config={config} transparentSky />}
          >
            <LazyVillaCanvas
              config={config}
              timeOfDay="day"
              preset={cameraPreset}
              presetNonce={presetNonce}
              zoomEvent={zoomEvent}
              active={sceneActive}
              mode="island"
              enableWheelZoom={false}
              touchRotate={touchRotate && !prefer2D}
              intro={isDesktop}
              prefer2D={prefer2D}
            />
          </Suspense>



          {/* Вертикальные инструменты у правого края макета — только десктоп */}
          <div className="absolute top-1/2 right-4 hidden -translate-y-1/2 flex-col gap-1.5 lg:flex xl:right-8">
            <button type="button" onClick={() => requestZoom(1)} aria-label="Приблизить дом" title="Приблизить" className={toolBtn}>
              <Plus size={16} />
            </button>
            <button type="button" onClick={() => requestZoom(-1)} aria-label="Отдалить дом" title="Отдалить" className={toolBtn}>
              <Minus size={16} />
            </button>
            <button type="button" onClick={resetCamera} aria-label="Сбросить положение камеры" title="Вернуть камеру" className={toolBtn}>
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              onClick={togglePrefer2D}
              aria-label={prefer2D ? 'Включить 3D-модель' : 'Переключить на 2D-схему'}
              title={prefer2D ? 'Вернуть 3D' : '2D-схема (экономит GPU)'}
              className={prefer2D ? toolBtnDark : toolBtn}
            >
              {prefer2D ? <Box size={16} /> : <Layers size={16} />}
            </button>
            <button
              type="button"
              onClick={() => openConfigurator("facade", "monolith-01")}
              aria-label="Открыть полноэкранный конфигуратор"
              title="Во весь экран"
              className={toolBtnDark}
            >
              <Maximize2 size={15} />
            </button>
          </div>
        </div>

        {/* Типографика и коммерческий оффер */}
        <div className="pointer-events-none relative z-20 order-1 px-5 pt-24 sm:px-8 lg:px-12 lg:pt-[92px] xl:pt-[108px]">
          <div className="max-w-[560px]">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.7 }}
              className="mb-7 flex items-center gap-3 whitespace-nowrap text-[10px] font-semibold tracking-[0.2em] text-walnut uppercase sm:text-[11px]"
            >
              <span className="h-px w-8 bg-walnut/60" />
              <span>01 · AXIOM × FORMA</span>
              <span className="hidden text-obsidian/35 sm:inline">/</span>
              <span className="hidden sm:inline">Проекты домов с интерактивным 3D</span>
            </motion.div>

            <h1 className="font-serif text-[clamp(2.35rem,9.4vw,4.6rem)] leading-[0.99] font-normal tracking-[-0.035em] text-obsidian lg:text-[clamp(3.1rem,4.9vw,5.8rem)] lg:leading-[0.98]">
              {HERO_LINES.map((line, index) => (
                <span key={line} className="block overflow-hidden pb-[0.05em]">
                  <motion.span
                    className={`block whitespace-nowrap ${index === 2 ? 'font-light text-walnut italic' : ''}`}
                    initial={reduceMotion ? false : { y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{
                      duration: reduceMotion ? 0 : 1.05,
                      delay: reduceMotion ? 0 : 0.12 + index * 0.14,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.62 }}
              className="mt-7 max-w-[390px] text-[14px] leading-[1.7] text-obsidian/70 sm:text-[15.5px]"
            >
              Проектируем современные загородные дома, объединяя природу, пространство и технологии.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.74 }}
              className="pointer-events-auto mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-10"
            >
              <a
                href="#projects"
                className="group inline-flex items-center justify-between gap-6 bg-coral-deep px-6 py-4 text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-forest sm:justify-start"
              >
                <span>Выбрать проект</span>
                <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-1" />
              </a>
              <button
                type="button"
                onClick={() => openConfigurator('facade', 'monolith-01')}
                className="group inline-flex items-center justify-between gap-6 border border-obsidian bg-ivory/80 px-6 py-4 text-[13px] font-semibold text-obsidian backdrop-blur transition-all hover:bg-obsidian hover:text-ivory sm:justify-start"
              >
                <span>Создать свой дом</span>
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </motion.div>


          </div>
        </div>

        {/* Мобильный пульт управления отдельно от модели — не закрывает архитектуру */}
        <div className="order-3 space-y-2 px-5 pb-5 sm:px-8 lg:hidden">
          <div className="flex border border-obsidian/12 bg-ivory">
            {CAMERA_PRESETS.map((item) => {
              const active = cameraPreset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCameraPreset(item.id)}
                  aria-pressed={active}
                  aria-label={`${item.index} — ${item.label}`}
                  className={`flex flex-1 items-center justify-center gap-1 px-1.5 py-2.5 text-[10.5px] font-medium transition ${
                    active ? 'bg-cobalt text-white' : 'text-obsidian/75 hover:bg-sky-tint'
                  }`}
                >
                  <span className={active ? 'text-champagne' : 'text-walnut'}>{item.index}</span>
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => requestZoom(1)}
              aria-label="Приблизить дом"
              className="flex items-center justify-center gap-1 border border-obsidian/15 bg-ivory py-2 text-xs font-semibold"
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              onClick={() => requestZoom(-1)}
              aria-label="Отдалить дом"
              className="flex items-center justify-center gap-1 border border-obsidian/15 bg-ivory py-2 text-xs font-semibold"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              onClick={resetCamera}
              aria-label="Вернуть камеру"
              className="flex items-center justify-center border border-obsidian/15 bg-ivory py-2 text-xs font-medium"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={togglePrefer2D}
              aria-label={prefer2D ? 'Показать 3D' : 'Показать схему 2D'}
              className={`flex items-center justify-center border py-2 text-[11px] font-medium ${
                prefer2D ? 'border-obsidian bg-obsidian text-ivory' : 'border-obsidian/15 bg-ivory text-obsidian'
              }`}
            >
              {prefer2D ? '3D' : '2D'}
            </button>
            <button
              type="button"
              onClick={() => setTouchRotate((v) => !v)}
              aria-label={touchRotate ? 'Жест пальцем: прокрутка страницы' : 'Жест пальцем: вращение модели'}
              aria-pressed={touchRotate}
              className={`flex items-center justify-center border py-2 ${
                touchRotate
                  ? 'border-obsidian/15 bg-ivory text-obsidian'
                  : 'border-walnut bg-champagne/50 text-obsidian'
              }`}
            >
              <Hand size={14} />
            </button>
          </div>
          <p className="text-[10px] text-obsidian/50">
            {touchRotate
              ? 'Поворот одним пальцем внутри модели · ручка «Рука» включает прокрутку пальцем'
              : 'Включена прокрутка страницы пальцем · нажмите «Рука», чтобы вращать дом'}
          </p>
        </div>
      </div>

      {/* Нижняя полоса данных дома и ракурсов камеры (десктоп) */}
      <div className="relative z-20 border-t border-obsidian/12 bg-ivory/92 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:h-[78px] lg:flex-nowrap lg:px-12 lg:py-0">
          <div className="flex items-center gap-4 sm:gap-6">
            <div>
              <p className="text-[13px] font-extrabold tracking-[0.18em] text-obsidian sm:text-[14px]">
                MONOLITH 01
              </p>
              <p className="mt-0.5 text-[10px] text-obsidian/50">Флагманский проект</p>
            </div>
            <div className="h-9 w-px bg-obsidian/12" />
            <dl className="flex items-center gap-4 sm:gap-6">
              {['180 м²', '2 этажа', '4 спальни'].map((value) => (
                <div key={value}>
                  <dt className="sr-only">Характеристика</dt>
                  <dd className="text-[13px] font-semibold text-obsidian sm:text-[15px]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hidden items-center gap-1 border border-obsidian/12 bg-white/40 p-1 lg:flex" role="group" aria-label="Ракурсы камеры на главном экране">
            {CAMERA_PRESETS.map((item) => {
              const active = cameraPreset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCameraPreset(item.id)}
                  aria-pressed={active}
                  className={`px-3 py-2 text-[11px] font-medium transition ${
                    active ? 'bg-forest text-ivory' : 'text-obsidian/75 hover:bg-mint hover:text-obsidian'
                  }`}
                >
                  <span className={active ? 'mr-1.5 text-champagne' : 'mr-1.5 text-walnut'}>{item.index}</span>
                  <span className="hidden xl:inline">{item.label}</span>
                  <span className="xl:hidden">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center justify-between gap-6 lg:w-auto lg:justify-end">
            <a href="#architecture" className="group flex items-center gap-3 text-[11px] font-medium text-obsidian/60 transition hover:text-obsidian">
              <span className="relative h-6 w-px overflow-hidden bg-obsidian/20" />
              <span className="tracking-wide">Листайте вниз</span>
            </a>
            <button
              type="button"
              onClick={() => openConfigurator("facade", "monolith-01")}
              className="flex items-center gap-2 text-[12px] font-semibold text-walnut transition hover:text-obsidian lg:hidden"
            >
              Во весь экран
              <Maximize2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
