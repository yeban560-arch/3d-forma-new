import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '@/data/content';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduceMotion = useReducedMotion();

  return (
    <section id="faq" className="section-line bg-ivory" aria-labelledby="faq-title">
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionKicker index="07" label="Частые вопросы" />
              <h2
                id="faq-title"
                className="mt-6 font-serif text-5xl leading-[1.04] tracking-[-0.03em] text-obsidian sm:text-6xl"
              >
                Отвечаем{' '}
                <span className="text-walnut italic">прямо.</span>
              </h2>
              <p className="mt-6 text-sm leading-[1.8] text-obsidian/65">
                Если вашего вопроса нет в списке, опишите его в форме ниже — текст заявки можно скопировать и отправить удобным способом.
              </p>
              <a
                href="#contacts"
                className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-obsidian underline decoration-walnut/60 underline-offset-4 transition hover:text-walnut"
              >
                Перейти к форме
                <ArrowUpRight size={14} />
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-obsidian/15">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = open === index;
                return (
                  <Reveal key={item.question} delay={index * 0.03}>
                    <div className="border-b border-obsidian/15">
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${index}`}
                        className="flex w-full items-start justify-between gap-6 py-6 text-left"
                      >
                        <span className="max-w-2xl text-base font-medium leading-snug text-obsidian sm:text-lg">
                          {item.question}
                        </span>
                        <Plus
                          size={20}
                          strokeWidth={1.5}
                          className={`mt-0.5 shrink-0 text-walnut transition-transform duration-300 ${
                            isOpen ? 'rotate-45' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`faq-answer-${index}`}
                            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="max-w-3xl pb-7 pr-8 text-sm leading-[1.85] text-obsidian/70">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
