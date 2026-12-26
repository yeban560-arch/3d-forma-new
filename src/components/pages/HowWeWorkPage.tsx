import { useEffect } from 'react';
import { ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import { BUILD_STAGES } from '@/data/content';
import { COMPANY } from '@/config/company';
import { useStore } from '@/store/useStore';

const CONDITIONS = [
  {
    title: 'Смета и договор до старта работ',
    text: 'Стоимость на сайте и в конфигураторе — предварительный ориентир. Точная смета составляется после адаптации плана под участок и фиксируется в договоре подряда. Цена меняется только по согласованию с клиентом.',
  },
  {
    title: 'Этапная оплата и приёмка',
    text: 'Оплата привязывается к завершённым и принятым этапам работ, а не к календарным обещаниям. Каждый этап закрывается актом выполненных работ и проверкой узлов.',
  },
  {
    title: 'Адаптация под участок',
    text: 'Перед проектированием проверяем рельеф, стороны света и требования к участку. Планировка, террасы и расположение окон согласовываются с вашей семьёй на бумаге и в 3D.',
  },
  {
    title: 'Гарантии — только документально',
    text: 'Мы не называем рекламных процентов и не придумываем красивых гарантий ради страницы. Конкретные сроки гарантийных обязательств на конструктив, кровлю и отделку прописываются в вашем договоре подряда.',
  },
];

export function HowWeWorkPage() {
  const open = useStore((s) => s.howWeWorkOpen);
  const close = useStore((s) => s.closeHowWeWork);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-ivory" role="region" aria-label="Страница Как мы работаем">
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-obsidian/10 bg-ivory/95 px-5 backdrop-blur sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={close}
          className="inline-flex items-center gap-2 text-xs font-semibold text-obsidian transition hover:text-coral-deep"
        >
          <ArrowLeft size={16} />
          На главную
        </button>
        <a
          href="#contacts"
          onClick={() => close()}
          className="bg-coral-deep px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-obsidian"
        >
          Обсудить проект
        </a>
      </div>

      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">FORMA · Условия сотрудничества</p>
        <h1 className="mt-4 max-w-4xl font-serif text-5xl leading-[1.04] text-obsidian sm:text-6xl lg:text-7xl">
          Как мы работаем: <span className="text-walnut italic">от участка до ключей.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-[1.8] text-obsidian/75">
          Понятный порядок проектирования и строительства без мелкого шрифта: вы заранее знаете, что происходит на каждом этапе, какие документы получаете и откуда берётся итоговая цена.
        </p>

        {/* Этапы */}
        <div className="mt-14 space-y-4">
          {BUILD_STAGES.map((stage) => (
            <article key={stage.index} className="grid grid-cols-1 gap-4 border border-obsidian/12 bg-white p-6 sm:grid-cols-[70px_1fr] sm:p-7">
              <span className="font-serif text-4xl text-walnut">{stage.index}</span>
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-serif text-2xl text-obsidian sm:text-3xl">{stage.title}</h2>
                  <span className="text-xs font-medium text-obsidian/50">{stage.duration}</span>
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-obsidian/75">{stage.text}</p>
                <p className="mt-3 inline-flex items-start gap-2 bg-butter px-3 py-2 text-xs text-obsidian/85">
                  <Check size={14} className="mt-0.5 shrink-0 text-coral-deep" />
                  <span><strong>Результат этапа:</strong> {stage.result}</span>
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Условия */}
        <section className="mt-16 bg-forest p-8 text-ivory sm:p-12">
          <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.2em] text-champagne uppercase">
            <ShieldCheck size={16} />
            Договор и обязательства
          </div>
          <h2 className="mt-4 font-serif text-4xl sm:text-5xl">Условия, которые можно проверить</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {CONDITIONS.map((c) => (
              <div key={c.title} className="border border-ivory/15 bg-white/5 p-5">
                <h3 className="font-serif text-2xl text-champagne">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/85">{c.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border border-obsidian/15 bg-butter p-6 sm:p-8">
          <div>
            <h3 className="font-serif text-3xl text-obsidian">Начнём с разговора о вашем участке</h3>
            <p className="mt-2 text-sm text-obsidian/70">{COMPANY.contacts.city} · {COMPANY.contacts.workingHours} · {COMPANY.contacts.phone}</p>
          </div>
          <a
            href="#contacts"
            onClick={() => close()}
            className="bg-coral-deep px-6 py-4 text-xs font-bold text-white transition hover:bg-obsidian"
          >
            Оставить заявку
          </a>
        </div>
      </div>
    </div>
  );
}
