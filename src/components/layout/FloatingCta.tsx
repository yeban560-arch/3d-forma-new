import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '@/store/useStore';

export function FloatingCta() {
  const [visible, setVisible] = useState(false);
  const configModalOpen = useStore((s) => s.isConfiguratorOpen);
  const projectPageOpen = useStore((s) => s.projectPageId !== null);
  const howWeWorkOpen = useStore((s) => s.howWeWorkOpen);
  const projectModalOpen = useStore((s) => s.openProjectId !== null);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 620);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible || configModalOpen || projectPageOpen || howWeWorkOpen || projectModalOpen) return null;

  return (
    <a
      href="#contacts"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 bg-coral-deep px-5 py-3.5 text-xs font-bold text-white shadow-lg transition hover:bg-obsidian sm:right-7 sm:bottom-7 sm:px-6"
      aria-label="Обсудить проект — перейти к форме заявки"
    >
      <span>Обсудить проект</span>
      <ArrowUpRight size={15} />
    </a>
  );
}
