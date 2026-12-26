import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Layers,
  Mail,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Share2,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { CAMERA_PRESETS, TIME_OF_DAY_PRESETS } from '@/config/company';
import { PROJECTS } from '@/data/projects';
import type { TimeOfDay } from '@/types';
import { useStore } from '@/store/useStore';
import {
  EXTRA_KEYS,
  calculatePrice,
  formatDelta,
  formatRubles,
  getExtraLabel,
  getFacadeInfo,
  getFrameInfo,
} from '@/utils/pricing';
import { openPrintableEstimate } from '@/utils/printEstimate';
import { makeShareUrl } from '@/utils/shareLink';
import { buildConfigSummary } from '@/utils/pricing';
import { usePageVisible } from '@/hooks/useEnvironment';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Modal } from '@/components/ui/Modal';
import { LogoMark } from '@/components/ui/Logo';
import { AnimatedPrice } from '@/components/ui/AnimatedPrice';
import { QuickLeadForm } from '@/components/forms/QuickLeadForm';
import { FallbackIllustration } from '@/components/three/FallbackIllustration';
import { OptionsPanel } from './OptionsPanel';

const LazyVillaCanvas = lazy(() =>
  import('@/components/three/VillaCanvas').then((m) => ({ default: m.VillaCanvas })),
);

const TIME_ICONS: Record<TimeOfDay, typeof Sun> = {
  morning: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

export function ConfiguratorModal() {
  const open = useStore((s) => s.isConfiguratorOpen);
  const close = useStore((s) => s.closeConfigurator);
  const config = useStore((s) => s.config);
  const activeProjectId = useStore((s) => s.activeProjectId);
  const setActiveProject = useStore((s) => s.setActiveProject);
  const applyConfig = useStore((s) => s.applyConfig);
  const timeOfDay = useStore((s) => s.timeOfDay);
  const setTimeOfDay = useStore((s) => s.setTimeOfDay);
  const cameraPreset = useStore((s) => s.cameraPreset);
  const presetNonce = useStore((s) => s.presetNonce);
  const zoomEvent = useStore((s) => s.zoomEvent);
  const setCameraPreset = useStore((s) => s.setCameraPreset);
  const resetCamera = useStore((s) => s.resetCamera);
  const requestZoom = useStore((s) => s.requestZoom);
  const saveProject = useStore((s) => s.saveProject);
  const resetConfig = useStore((s) => s.resetConfig);
  const showToast = useStore((s) => s.showToast);
  const compareBaseline = useStore((s) => s.compareBaseline);
  const setCompareBaseline = useStore((s) => s.setCompareBaseline);

  const pageVisible = usePageVisible();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const reduceMotion = useReducedMotion();

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [lite2D, setLite2D] = useState(false);
  const [nativeFs, setNativeFs] = useState(false);

  useEffect(() => {
    const onFs = () => setNativeFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    if (open) {
      setBreakdownOpen(false);
      setCompareOpen(false);
      setOfferOpen(false);
    }
  }, [open]);

  const activeProject = PROJECTS.find((item) => item.id === activeProjectId) ?? PROJECTS[0];
  const price = calculatePrice(config, activeProjectId);
  const facadeInfo = getFacadeInfo(config.facade);
  const frameInfo = getFrameInfo(config.frameColor);

  const handleDownload = () => {
    const mode = openPrintableEstimate({
      config,
      projectId: activeProjectId,
      projectLabel: `${activeProject.code} · ${activeProject.area} м²`,
    });
    showToast(
      mode === 'opened'
        ? 'Открыта печатная страница с изображением — выберите «Сохранить как PDF»'
        : 'Файл расчёта скачан — откройте его и сохраните в PDF через печать',
    );
  };

  const handleShareLink = async () => {
    const url = makeShareUrl(activeProjectId, config);
    try {
      window.history.replaceState(null, '', url);
    } catch {
      // Игнорируем ограничения history в некоторых локальных режимах.
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Ссылка на вашу конфигурацию скопирована — получатель сразу откроет её в 3D');
    } catch {
      showToast('Ссылка записана в адресную строку браузера — скопируйте её оттуда');
    }
  };

  const handleEmailEstimate = () => {
    const subject = `Расчёт дома ${activeProject.code} — ${formatRubles(price.total)}`;
    const body = [
      `Добрый день! Хочу рассмотреть этот вариант дома FORMA:`,
      `Проект: ${activeProject.code} (${activeProject.area} м²), ID: ${activeProject.id}`,
      `Комплектация: ${buildConfigSummary(config)}`,
      `Предварительная стоимость: ${formatRubles(price.total)} (${formatRubles(price.pricePerSqm)} за м²)`,
      `Цена предварительная и уточняется под участок.`,
    ].join('\n');
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const toggleNativeFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      showToast('Браузер не разрешил системный полноэкранный режим — окно уже на весь экран');
    }
  };

  // Сравнение эталона и текущего варианта
  const baselinePrice = compareBaseline
    ? calculatePrice(compareBaseline.config, compareBaseline.projectId)
    : null;
  const diffTotal = baselinePrice ? price.total - baselinePrice.total : 0;

  const optionRows: Array<{ key: string; label: string; bVal: string; cVal: string; diff: boolean }> = [
    {
      key: 'model',
      label: 'Проект',
      bVal: compareBaseline
        ? PROJECTS.find((p) => p.id === compareBaseline.projectId)?.code ?? ''
        : '',
      cVal: activeProject.code,
      diff: Boolean(compareBaseline && compareBaseline.projectId !== activeProjectId),
    },
    {
      key: 'facade',
      label: 'Фасад',
      bVal: compareBaseline ? getFacadeInfo(compareBaseline.config.facade).name : '',
      cVal: facadeInfo.name,
      diff: Boolean(compareBaseline && compareBaseline.config.facade !== config.facade),
    },
    {
      key: 'frame',
      label: 'Цвет рам',
      bVal: compareBaseline ? getFrameInfo(compareBaseline.config.frameColor).name : '',
      cVal: frameInfo.name,
      diff: Boolean(compareBaseline && compareBaseline.config.frameColor !== config.frameColor),
    },
    ...EXTRA_KEYS.map((key) => {
      const bOn = compareBaseline ? compareBaseline.config[key] : false;
      const cOn = config[key];
      return {
        key,
        label: getExtraLabel(key),
        bVal: bOn ? 'Вкл' : '—',
        cVal: cOn ? 'Вкл' : '—',
        diff: bOn !== cOn,
      };
    }),
  ];

  return (
    <Modal
      open={open}
      onClose={close}
      title={`3D-конфигуратор ${activeProject.code}`}
      variant="fullscreen"
    >
      <div className="flex h-full w-full flex-col bg-ivory text-obsidian">
        {/* Верхняя панель */}
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 bg-obsidian px-3 text-ivory sm:h-16 sm:px-5">
          <div className="flex shrink-0 items-center gap-3">
            <LogoMark tone="light" size={30} className="hidden sm:block" />
            <div className="leading-tight">
              <p className="text-[11px] font-bold tracking-[0.18em]">{activeProject.code}</p>
              <p className="hidden text-[9px] tracking-widest text-ivory/45 uppercase sm:block">
                FORMA CONFIGURATOR
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Ракурсы камеры">
            {CAMERA_PRESETS.map((item) => {
              const active = cameraPreset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLite2D(false);
                    setCameraPreset(item.id);
                  }}
                  aria-pressed={active}
                  aria-label={`${item.index} — ${item.label}`}
                  title={item.label}
                  className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium transition sm:px-3 ${
                    active ? 'bg-champagne text-obsidian' : 'text-ivory/75 hover:bg-white/10 hover:text-ivory'
                  }`}
                >
                  <span>{item.index}</span>
                  <span className="hidden xl:inline">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={resetCamera}
              aria-label="Сбросить камеру"
              title="Сбросить камеру"
              className="flex h-9 w-9 items-center justify-center border border-ivory/15 text-ivory transition hover:bg-ivory hover:text-obsidian sm:h-10 sm:w-10"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              onClick={toggleNativeFullscreen}
              aria-label="Переключить полноэкранный режим браузера"
              className="hidden h-10 w-10 items-center justify-center border border-ivory/15 text-ivory transition hover:bg-ivory hover:text-obsidian sm:flex"
            >
              {nativeFs ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button
              type="button"
              onClick={close}
              aria-label="Выйти из конфигуратора"
              className="flex h-9 items-center gap-1.5 bg-ivory px-3 text-xs font-semibold text-obsidian transition hover:bg-champagne sm:h-10 sm:px-4"
            >
              <span className="hidden sm:inline">Выход</span>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Сцена, панели и боковые окна */}
        <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="relative min-h-[170px] flex-1 overflow-clip bg-ivory">
            <Suspense
              fallback={
                activeProjectId === 'monolith-01' ? (
                  <FallbackIllustration config={config} timeOfDay={timeOfDay} />
                ) : null
              }
            >
              <LazyVillaCanvas
                projectId={activeProjectId}
                config={config}
                timeOfDay={timeOfDay}
                preset={cameraPreset}
                presetNonce={presetNonce}
                zoomEvent={zoomEvent}
                active={open && pageVisible}
                mode="landscape"
                enableWheelZoom={true}
                touchRotate={true}
                intro={true}
                prefer2D={lite2D}
              />
            </Suspense>

            {/* Время суток */}
            <div
              className="absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 bg-obsidian/88 p-1 text-ivory shadow-md backdrop-blur"
              role="group"
              aria-label="Время суток"
            >
              {TIME_OF_DAY_PRESETS.map((item) => {
                const Icon = TIME_ICONS[item.id];
                const active = timeOfDay === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTimeOfDay(item.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition sm:px-3 ${
                      active ? 'bg-champagne text-obsidian' : 'text-ivory/80 hover:bg-white/10 hover:text-ivory'
                    }`}
                  >
                    <Icon size={13} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Упрощённый режим для слабых устройств */}
            <button
              type="button"
              onClick={() => setLite2D((v) => !v)}
              aria-pressed={lite2D}
              title="Упрощённый 2D-режим экономит заряд и подходит слабым смартфонам"
              className={`absolute top-3 right-3 z-20 px-3 py-2 text-[10px] font-bold tracking-wider uppercase shadow-sm transition ${
                lite2D ? 'bg-coral-deep text-white' : 'bg-ivory/92 text-obsidian hover:bg-obsidian hover:text-ivory'
              }`}
            >
              {lite2D ? 'Включить 3D' : '2D-режим'}
            </button>

            {/* Зум кнопками */}
            {!lite2D && (
              <div className="absolute top-14 left-3 z-20 flex flex-row gap-1.5 sm:top-16 sm:flex-col">
                <button
                  type="button"
                  onClick={() => requestZoom(1)}
                  aria-label="Приблизить модель в конфигураторе"
                  className="flex h-9 w-9 items-center justify-center border border-obsidian/15 bg-ivory/90 text-obsidian shadow-sm backdrop-blur hover:bg-obsidian hover:text-ivory"
                >
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => requestZoom(-1)}
                  aria-label="Отдалить модель в конфигураторе"
                  className="flex h-9 w-9 items-center justify-center border border-obsidian/15 bg-ivory/90 text-obsidian shadow-sm backdrop-blur hover:bg-obsidian hover:text-ivory"
                >
                  <Minus size={15} />
                </button>
              </div>
            )}

            {/* Переключатель 4 проектов прямо на сцене */}
            <div
              className="absolute bottom-2.5 left-1/2 z-20 flex w-max max-w-[calc(100%-20px)] -translate-x-1/2 items-center gap-1 border border-obsidian/15 bg-ivory/95 p-1 shadow-md backdrop-blur"
              role="group"
              aria-label="Выбор проекта для 3D-конфигуратора"
            >
              {PROJECTS.map((item) => {
                const active = item.id === activeProjectId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveProject(item.id)}
                    aria-pressed={active}
                    aria-label={item.code}
                    className={`flex flex-col items-center px-2.5 py-1.5 leading-tight transition sm:px-4 ${
                      active ? 'bg-obsidian text-ivory' : 'text-obsidian hover:bg-butter'
                    }`}
                  >
                    <span className="text-[10px] font-bold tracking-wider sm:text-[11px]">{item.name}</span>
                    <span className={`hidden text-[9px] sm:block ${active ? 'text-ivory/65' : 'text-obsidian/45'}`}>
                      {item.area} м²
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Окно сравнения двух конфигураций */}
            <AnimatePresence>
              {compareOpen && (
                <motion.div
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-20 left-3 z-30 max-h-[62%] w-[min(500px,calc(100%-24px))] overflow-y-auto border border-obsidian bg-white p-4 shadow-2xl config-scroll sm:p-5"
                  aria-label="Сравнение двух конфигураций"
                >
                  <div className="flex items-center justify-between border-b border-obsidian/12 pb-3">
                    <h3 className="text-xs font-bold tracking-[0.14em] text-obsidian uppercase">
                      Сравнение конфигураций
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCompareOpen(false)}
                      aria-label="Закрыть сравнение"
                      className="p-1 text-obsidian/60 hover:text-obsidian"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {!compareBaseline || !baselinePrice ? (
                    <div className="mt-4 text-xs leading-relaxed text-obsidian/75">
                      <p>Зафиксируйте сейчас выбранный вариант как эталон — а затем меняйте материалы и опции в панели справа, чтобы видеть разницу в реальном времени.</p>
                      <button
                        type="button"
                        onClick={() => setCompareBaseline({ projectId: activeProjectId, config: { ...config } })}
                        className="mt-4 bg-obsidian px-4 py-2.5 text-xs font-semibold text-ivory"
                      >
                        Зафиксировать текущий вариант как эталон
                      </button>
                    </div>
                  ) : (
                    <>
                      <table className="mt-3 w-full border-collapse text-[11px] sm:text-xs">
                        <thead>
                          <tr className="border-b border-obsidian/20 text-left text-[10px] text-obsidian/50 uppercase">
                            <th className="py-1.5">Параметр</th>
                            <th className="py-1.5 text-center">Эталон</th>
                            <th className="py-1.5 text-center">Текущий</th>
                          </tr>
                        </thead>
                        <tbody>
                          {optionRows.map((r) => (
                            <tr key={r.key} className={`border-b border-obsidian/8 ${r.diff ? 'bg-butter font-semibold' : ''}`}>
                              <td className="py-1.5 pr-2">{r.label}</td>
                              <td className="py-1.5 text-center text-obsidian/70">{r.bVal}</td>
                              <td className={`py-1.5 text-center ${r.diff ? 'text-coral-deep' : ''}`}>{r.cVal}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="mt-3 bg-butter p-3 text-xs">
                        <p>
                          Эталон: <strong>{formatRubles(baselinePrice.total)}</strong>
                        </p>
                        <p className="mt-1">
                          Сейчас: <strong>{formatRubles(price.total)}</strong>
                        </p>
                        <p className="mt-2 font-bold text-obsidian">
                          {diffTotal === 0
                            ? 'Итоговые цены совпадают'
                            : `Разница сейчас ${diffTotal > 0 ? '+' : '−'} ${formatRubles(Math.abs(diffTotal))}`}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            applyConfig({ ...compareBaseline.config });
                            setActiveProject(compareBaseline.projectId);
                          }}
                          className="bg-obsidian px-3 py-2 text-[11px] font-semibold text-ivory"
                        >
                          Применить эталон
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompareBaseline({ projectId: activeProjectId, config: { ...config } })}
                          className="border border-obsidian/25 px-3 py-2 text-[11px] font-semibold text-obsidian"
                        >
                          Заменить эталон текущим
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Панель управления справа (десктоп) */}
          {isDesktop && (
            <aside className="flex w-[380px] shrink-0 flex-col border-l border-obsidian/12 bg-ivory xl:w-[400px]" aria-label="Панель настройки виллы">
              <div className="config-scroll flex-1 overflow-y-auto">{<OptionsPanel idPrefix="cfg-desk" />}</div>
            </aside>
          )}

          {/* Выдвижная нижняя панель (мобильный) */}
          {!isDesktop && (
            <div className="shrink-0 border-t border-obsidian/15 bg-ivory">
              <button
                type="button"
                onClick={() => setMobileSheetOpen((v) => !v)}
                aria-expanded={mobileSheetOpen}
                aria-controls="mobile-configurator-sheet"
                className="flex h-11 w-full items-center justify-between px-4 text-left"
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-obsidian">
                  <SlidersHorizontal size={14} className="text-walnut" />
                  Настроить модель, фасад и опции
                </span>
                {mobileSheetOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              </button>
              <AnimatePresence initial={false}>
                {mobileSheetOpen && (
                  <motion.div
                    id="mobile-configurator-sheet"
                    initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={{ height: '31dvh', opacity: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="config-scroll h-full overflow-y-auto border-t border-obsidian/10">
                      {<OptionsPanel idPrefix="cfg-mob" />}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Форма заявки прямо из конфигуратора (выезжает справа, не закрывая нижнюю цену) */}
          <AnimatePresence>
            {offerOpen && (
              <motion.div
                initial={reduceMotion ? { opacity: 0 } : { x: 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { x: 40, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.25 }}
                className="absolute inset-y-0 right-0 z-40 w-full max-w-[440px] overflow-y-auto border-l border-obsidian/20 bg-ivory p-5 shadow-2xl config-scroll sm:p-7"
                aria-label="Получение предложения"
              >
                <div className="mb-4 flex items-start justify-between gap-3 border-b border-obsidian/15 pb-4">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.18em] text-walnut uppercase">Ваша конфигурация готова</p>
                    <h3 className="mt-1 font-serif text-3xl text-obsidian">Получить предложение</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOfferOpen(false)}
                    aria-label="Закрыть форму предложения"
                    className="flex h-9 w-9 items-center justify-center border border-obsidian/15 text-obsidian transition hover:bg-obsidian hover:text-ivory"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="mb-4 text-xs leading-relaxed text-obsidian/70">
                  {activeProject.code} · {formatRubles(price.total)} — заявка отправится с точным списком опций и ценой, чтобы специалист считал не «на глаз».
                </p>
                <QuickLeadForm
                  projectId={activeProjectId}
                  config={config}
                  formId={`cfg-offer-${activeProjectId}`}
                  compact
                  onClose={() => setOfferOpen(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Всплывающая смета */}
          <AnimatePresence>
            {breakdownOpen && (
              <motion.div
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="config-scroll fixed right-3 bottom-[170px] left-3 z-[95] max-h-[58vh] overflow-y-auto border border-obsidian bg-white p-5 shadow-2xl sm:right-auto sm:bottom-28 sm:left-6 sm:w-[380px]"
                role="region"
                aria-label="Построчный расчёт стоимости"
              >
                <div className="flex items-center justify-between border-b border-obsidian/15 pb-3">
                  <h3 className="text-xs font-bold tracking-[0.14em] text-obsidian uppercase">Построчная смета</h3>
                  <button type="button" onClick={() => setBreakdownOpen(false)} aria-label="Закрыть смету" className="p-1 text-obsidian/60">
                    <X size={16} />
                  </button>
                </div>
                <dl className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-obsidian/70">База ({price.area} м²)</dt>
                    <dd className="font-semibold">{formatRubles(price.basePrice)}</dd>
                  </div>
                  {EXTRA_KEYS.map((key) => (
                    <div key={key} className={`flex justify-between gap-3 ${config[key] ? '' : 'text-obsidian/35'}`}>
                      <dt>{getExtraLabel(key)}</dt>
                      <dd className={config[key] ? 'font-medium' : ''}>
                        {config[key] ? formatRubles(price.options[key]) : 'не выбрано'}
                      </dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 border-t border-obsidian/10 pt-2">
                    <dt className="text-obsidian/70">Разница фасада</dt>
                    <dd>{formatDelta(price.facadeDelta)}</dd>
                  </div>
                </dl>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Нижняя панель цены и действий */}
        <div className="relative z-30 shrink-0 border-t-2 border-obsidian bg-ivory px-4 py-2.5 sm:px-6 lg:flex lg:h-[92px] lg:items-center lg:justify-between lg:py-0">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 lg:justify-start lg:gap-x-8">
            <div>
              <p className="text-[9px] font-semibold tracking-[0.14em] text-obsidian/50 uppercase">
                Предварительная цена · {activeProject.code}
              </p>
              <p className="font-serif text-[26px] leading-tight text-obsidian lg:text-[32px]">
                <AnimatedPrice value={price.total} />
              </p>
              <span className="sr-only" aria-live="polite">
                {formatRubles(price.total)}
              </span>
            </div>
            <div className="text-[11px] text-obsidian/65">
              <p>
                База {formatRubles(price.basePrice)} · {formatRubles(price.pricePerSqm)}/м²
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10.5px]">
                <button type="button" onClick={() => setBreakdownOpen((v) => !v)} aria-expanded={breakdownOpen} className="font-semibold text-walnut hover:text-obsidian">
                  Смета
                </button>
                <span className="text-obsidian/25">·</span>
                <button type="button" onClick={() => setCompareOpen((v) => !v)} aria-expanded={compareOpen} className="inline-flex items-center gap-1 font-semibold text-walnut hover:text-obsidian">
                  <Layers size={11} /> Сравнить
                </button>
                <span className="text-obsidian/25">·</span>
                <button type="button" onClick={handleShareLink} className="inline-flex items-center gap-1 font-semibold text-walnut hover:text-obsidian">
                  <Share2 size={11} /> Ссылка на вариант
                </button>
                <span className="text-obsidian/25">·</span>
                <button type="button" onClick={handleEmailEstimate} className="inline-flex items-center gap-1 font-semibold text-walnut hover:text-obsidian">
                  <Mail size={11} /> На почту
                </button>
              </div>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5 lg:mt-0 lg:flex lg:items-center lg:gap-2">
            <button
              type="button"
              onClick={saveProject}
              className="flex items-center justify-center gap-1.5 border border-obsidian/20 px-3 py-2.5 text-[11px] font-semibold text-obsidian transition hover:border-obsidian lg:px-3.5 lg:text-xs"
            >
              <Save size={13} />
              <span>Сохранить проект</span>
            </button>
            <button
              type="button"
              onClick={resetConfig}
              className="flex items-center justify-center gap-1.5 border border-obsidian/20 px-3 py-2.5 text-[11px] font-semibold text-obsidian transition hover:border-obsidian lg:px-3.5 lg:text-xs"
            >
              <RotateCcw size={13} />
              <span>Сбросить настройки</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 border border-obsidian px-3 py-2.5 text-[11px] font-semibold text-obsidian transition hover:bg-obsidian hover:text-ivory lg:px-3.5 lg:text-xs"
            >
              <Download size={13} />
              <span>Скачать расчёт</span>
            </button>
            <button
              type="button"
              onClick={() => setOfferOpen(true)}
              className="flex items-center justify-center gap-1.5 bg-coral-deep px-3 py-2.5 text-[11px] font-semibold text-white transition hover:bg-obsidian lg:px-4 lg:text-xs"
            >
              <span>Получить предложение</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
