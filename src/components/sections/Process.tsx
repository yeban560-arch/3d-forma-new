import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { BUILD_STAGES } from '@/data/content';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';
import { useStore } from '@/store/useStore';

export function Process() {
  const [openIndex, setOpenIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const openHowWeWork = useStore((s) => s.openHowWeWork);

  return (
    <section id="process" className="border-t border-obsidian/15 bg-mint" aria-labelledby="process-title">
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal className="lg:sticky lg:top-28">
              <SectionKicker index="06" label="Этапы строительства" />
              <h2
                id="process-title"
                className="mt-6 font-serif text-5xl leading-[1.04] tracking-[-0.03em] text-obsidian sm:text-6xl"
              >
                Спокойный порядок{' '}
                <span className="text-walnut italic">больших дел.</span>
              </h2>
              <p className="mt-6 text-sm leading-[1.8] text-obsidian/70">
                Стройка начинается задолго до бетона — с исходных данных, геологии и ясных чертежей. В указанные ориентиры проектирования заложена логика решений, а не рекламный девиз.
              </p>
              <div className="mt-8 flex flex-col items-start gap-3">
                <a
                  href="#contacts"
                  className="inline-flex items-center gap-2 border border-obsidian bg-obsidian px-5 py-3.5 text-xs font-semibold text-ivory transition hover:bg-walnut hover:border-walnut"
                >
                  Обсудить этап проектирования
                  <ArrowUpRight size={15} />
                </a>
                <button
                  type="button"
                  onClick={openHowWeWork}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-obsidian underline decoration-coral underline-offset-4 transition hover:text-coral-deep"
                >
                  Открыть страницу «Как мы работаем» — условия и договор
                </button>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-obsidian/20">
              {BUILD_STAGES.map((stage, index) => {
                const isOpen = openIndex === index;
                return (
                  <Reveal key={stage.index} delay={index * 0.04}>
                    <div className="border-b border-obsidian/20">
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? -1 : index)}
                        aria-expanded={isOpen}
                        aria-controls={`stage-panel-${index}`}
                        className="group flex w-full items-center gap-5 py-6 text-left sm:py-7"
                      >
                        <span className={`font-serif text-3xl transition-colors ${isOpen ? 'text-walnut' : 'text-obsidian/40'}`}>
                          {stage.index}
                        </span>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-obsidian sm:text-2xl">
                            {stage.title}
                          </h3>
                          <p className="mt-1 text-[11px] font-medium tracking-wide text-walnut sm:text-xs">
                            {stage.duration}
                          </p>
                        </div>
                        <span
                          className={`flex h-10 w-10 items-center justify-center border transition ${
                            isOpen
                              ? 'border-obsidian bg-obsidian text-ivory'
                              : 'border-obsidian/20 text-obsidian group-hover:border-obsidian'
                          }`}
                        >
                          {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`stage-panel-${index}`}
                            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-1 gap-6 pb-8 pl-14 sm:grid-cols-2 sm:pl-[76px]">
                              <div>
                                <p className="text-[10px] font-semibold tracking-[0.18em] text-obsidian/45 uppercase">
                                  Что происходит
                                </p>
                                <p className="mt-2 text-sm leading-[1.8] text-obsidian/75">{stage.text}</p>
                              </div>
                              <div className="border-l-4 border-coral bg-butter p-5">
                                <p className="text-[10px] font-semibold tracking-[0.18em] text-walnut uppercase">
                                  Результат этапа
                                </p>
                                <p className="mt-2 text-sm leading-[1.75] text-obsidian/80">{stage.result}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                );
              })}
            </div>
            <p className="mt-5 text-xs leading-relaxed text-obsidian/50">
              Указанные интервалы — ориентиры проектных работ, а не гарантированный срок строительства конкретного дома. Календарный график работ фиксируется в договоре после адаптации проекта и подбора комплектации.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
