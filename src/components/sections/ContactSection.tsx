import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { PROJECTS } from '@/data/projects';
import { useStore } from '@/store/useStore';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';
import { QuickLeadForm } from '@/components/forms/QuickLeadForm';

export function ContactSection() {
  const formProjectLabel = useStore((s) => s.formProject);
  const storeConfig = useStore((s) => s.config);

  const projectForForm =
    PROJECTS.find((p) => formProjectLabel.startsWith(p.code)) ?? PROJECTS[0];

  return (
    <section id="contacts" className="architectural-grid-light bg-azure-dark text-ivory" aria-labelledby="contacts-title">
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionKicker index="08" label="Контакты и заявка" light />
              <h2
                id="contacts-title"
                className="mt-6 font-serif text-5xl leading-[1.04] tracking-[-0.03em] text-ivory sm:text-6xl"
              >
                Обсудим ваш <span className="text-champagne italic">будущий дом.</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-[1.85] text-ivory/75 sm:text-[15px]">
                Пришлите нам выбранный проект и конфигурацию — мы подготовим предварительный расчёт, уточним сроки и ответим на вопросы по участку. Для звонка достаточно выбрать удобный способ связи ниже.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-10 space-y-5 border-t border-ivory/15 pt-8">
                <a
                  href={COMPANY.contacts.phoneHref}
                  className="group flex items-center gap-4 font-serif text-3xl text-ivory transition hover:text-champagne"
                >
                  <span className="flex h-11 w-11 items-center justify-center bg-champagne/15 text-champagne transition group-hover:bg-champagne group-hover:text-obsidian">
                    <Phone size={17} />
                  </span>
                  {COMPANY.contacts.phone}
                </a>
                <a
                  href={`mailto:${COMPANY.contacts.email}`}
                  className="group flex items-center gap-4 text-base text-ivory/85 transition hover:text-champagne sm:text-lg"
                >
                  <span className="flex h-11 w-11 items-center justify-center bg-white/10 text-champagne transition group-hover:bg-champagne group-hover:text-obsidian">
                    <Mail size={17} />
                  </span>
                  {COMPANY.contacts.email}
                </a>
                <div className="flex items-center gap-4 text-sm text-ivory/80">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-white/10 text-champagne">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <p className="font-medium text-ivory">{COMPANY.contacts.city}</p>
                    <p className="mt-0.5 text-xs text-ivory/55">{COMPANY.contacts.workingHours}</p>
                  </div>
                </div>
              </div>

              {/* Быстрая связь в мессенджерах */}
              <div className="mt-8">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-ivory/50 uppercase">
                  Быстрее связаться в мессенджерах
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={COMPANY.contacts.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-ivory/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-champagne hover:text-obsidian"
                  >
                    <MessageCircle size={15} />
                    WhatsApp
                  </a>
                  <a
                    href={COMPANY.contacts.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-ivory/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-champagne hover:text-obsidian"
                  >
                    <Send size={15} />
                    Telegram
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="border-t-4 border-champagne bg-ivory p-6 text-obsidian shadow-2xl sm:p-10">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-obsidian/12 pb-5">
                  <h3 className="font-serif text-3xl text-obsidian sm:text-4xl">Получить расчёт проекта</h3>
                  <span className="text-xs text-obsidian/50">Короткая форма · меньше минуты</span>
                </div>
                <QuickLeadForm
                  key={formProjectLabel}
                  projectId={projectForForm.id}
                  config={storeConfig}
                  formId="contacts-short"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
