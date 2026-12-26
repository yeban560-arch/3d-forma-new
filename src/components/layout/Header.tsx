import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { Logo } from '@/components/ui/Logo';
import { useStore } from '@/store/useStore';

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: 'Проекты', href: '#projects' },
  { label: 'Архитектура', href: '#architecture' },
  { label: 'Материалы', href: '#materials' },
  { label: 'Процесс', href: '#process' },
  { label: 'Вопросы', href: '#faq' },
  { label: 'Контакты', href: '#contacts' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const openConfigurator = useStore((s) => s.openConfigurator);
  const openHowWeWork = useStore((s) => s.openHowWeWork);
  const projectPageId = useStore((s) => s.projectPageId);
  const howWeWorkOpen = useStore((s) => s.howWeWorkOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Меню закрывается при открытии страницы проекта или раздела «Как мы работаем»
  useEffect(() => {
    setMenuOpen(false);
  }, [projectPageId, howWeWorkOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const startConfigurator = () => {
    setMenuOpen(false);
    openConfigurator('facade');
  };

  const openAbout = () => {
    setMenuOpen(false);
    openHowWeWork();
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-colors duration-300 ${
        scrolled || menuOpen
          ? 'border-obsidian/12 bg-ivory/95 backdrop-blur-md'
          : 'border-transparent bg-ivory/80 backdrop-blur-sm'
      }`}
      aria-label="Главная навигация"
    >
      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <a
          href="#top"
          onClick={() => setMenuOpen(false)}
          className="shrink-0"
          aria-label={`${COMPANY.partnership} — на главную`}
        >
          <Logo />
        </a>

        <nav className="hidden items-center gap-7 xl:flex" aria-label="Разделы сайта">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[11px] font-semibold tracking-[0.16em] text-obsidian/70 uppercase transition hover:text-coral-deep"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={openAbout}
            className="text-[11px] font-semibold tracking-[0.16em] text-obsidian/70 uppercase transition hover:text-coral-deep"
          >
            Как мы работаем
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={COMPANY.contacts.phoneHref}
            className="hidden items-center gap-2 text-[12px] font-semibold text-obsidian transition hover:text-coral-deep lg:inline-flex"
          >
            <Phone size={14} className="text-coral-deep" />
            {COMPANY.contacts.phone}
          </a>

          <button
            type="button"
            onClick={startConfigurator}
            className="hidden items-center gap-2 bg-obsidian px-4 py-3 text-[11px] font-bold tracking-[0.12em] text-ivory uppercase transition hover:bg-coral-deep sm:inline-flex"
          >
            3D-конфигуратор
            <ArrowUpRight size={14} />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            className="flex h-11 w-11 items-center justify-center border border-obsidian/15 text-obsidian transition hover:bg-obsidian hover:text-ivory xl:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-obsidian/12 bg-ivory xl:hidden">
          <nav className="mx-auto max-w-[1600px] px-5 py-5 sm:px-8" aria-label="Разделы сайта">
            <ul className="flex flex-col divide-y divide-obsidian/10">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3.5 text-sm font-semibold tracking-[0.08em] text-obsidian/80 uppercase transition hover:text-coral-deep"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openAbout}
                  className="block w-full py-3.5 text-left text-sm font-semibold tracking-[0.08em] text-obsidian/80 uppercase transition hover:text-coral-deep"
                >
                  Как мы работаем
                </button>
              </li>
            </ul>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={startConfigurator}
                className="inline-flex items-center justify-center gap-2 bg-coral-deep px-5 py-3.5 text-xs font-bold text-white uppercase transition hover:bg-obsidian"
              >
                3D-конфигуратор
                <ArrowUpRight size={15} />
              </button>
              <a
                href={COMPANY.contacts.phoneHref}
                className="inline-flex items-center justify-center gap-2 border border-obsidian/20 px-5 py-3.5 text-xs font-semibold text-obsidian transition hover:bg-obsidian hover:text-ivory"
              >
                <Phone size={14} />
                {COMPANY.contacts.phone}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
