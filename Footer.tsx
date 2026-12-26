import { ArrowUp, Download } from 'lucide-react';
import { downloadSiteZip } from '@/utils/makeSiteZip';
import { COMPANY } from '@/config/company';
import { Logo } from '@/components/ui/Logo';
import { useStore } from '@/store/useStore';

export function Footer() {
  const year = new Date().getFullYear();
  const openConfigurator = useStore((s) => s.openConfigurator);
  const openHowWeWork = useStore((s) => s.openHowWeWork);

  return (
    <footer className="border-t border-sun/30 bg-forest-dark text-ivory">
      <div className="mx-auto max-w-[1600px] px-5 pt-16 pb-10 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 border-b border-ivory/10 pb-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="mb-4 text-[10px] font-semibold tracking-[0.2em] text-champagne/80 uppercase">FORMA · Загородная архитектура</p>
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/75">
              {COMPANY.description}
            </p>
            <p className="mt-6 text-[10px] font-semibold tracking-[0.22em] text-champagne uppercase">
              {COMPANY.partnership}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-ivory/50 uppercase">Каталог и проекты</p>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/85">
              <li><a href="#projects" className="transition hover:text-champagne">Проекты домов</a></li>
              <li><a href="#architecture" className="transition hover:text-champagne">Архитектура</a></li>
              <li>
                <button
                  type="button"
                  onClick={() => openConfigurator()}
                  className="text-left transition hover:text-champagne"
                >
                  3D-конфигуратор
                </button>
              </li>
              <li><a href="#materials" className="transition hover:text-champagne">Материалы</a></li>
              <li>
                <button type="button" onClick={openHowWeWork} className="text-left transition hover:text-champagne">
                  Как мы работаем
                </button>
              </li>
              <li><a href="#about" className="transition hover:text-champagne">О компании</a></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-ivory/50 uppercase">Контакты</p>
            <ul className="mt-4 space-y-3 text-sm text-ivory/85">
              <li>
                <a href={COMPANY.contacts.phoneHref} className="text-lg font-semibold text-ivory transition hover:text-champagne">
                  {COMPANY.contacts.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY.contacts.email}`} className="transition hover:text-champagne">
                  {COMPANY.contacts.email}
                </a>
              </li>
              <li className="text-ivory/70">{COMPANY.contacts.city}</li>
              <li className="text-ivory/55">{COMPANY.contacts.workingHours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-3xl text-[11px] leading-relaxed text-ivory/55">
            © {year} {COMPANY.partnership}. Все проекты адаптируются под ваш участок и пожелания семьи. Стоимость и сроки на сайте предварительные, не являются публичной офертой и уточняются после составления проектной документации и договора.
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={downloadSiteZip}
              title="Скачать готовый архив сайта (внутри index.html) для загрузки на хостинг"
              className="inline-flex items-center gap-2 border border-ivory/30 bg-white/5 px-4 py-3 text-xs font-medium text-ivory transition hover:bg-ivory hover:text-obsidian"
            >
              <Download size={14} />
              Скачать сайт (.zip)
            </button>
            <a
              href="#top"
              className="inline-flex items-center gap-2 border border-ivory/25 px-4 py-3 text-xs font-medium text-ivory transition hover:bg-ivory hover:text-obsidian"
            >
              Наверх
              <ArrowUp size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
