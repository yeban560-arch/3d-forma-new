import { lazy, Suspense, useEffect, useRef } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingCta } from '@/components/layout/FloatingCta';
import { Hero } from '@/components/sections/Hero';
import { Philosophy } from '@/components/sections/Philosophy';
import { Collection } from '@/components/sections/Collection';
import { CommercialPackages } from '@/components/sections/CommercialPackages';
import { ConfiguratorTeaser } from '@/components/sections/ConfiguratorTeaser';
import { Materials } from '@/components/sections/Materials';
import { Process } from '@/components/sections/Process';
import { Faq } from '@/components/sections/Faq';
import { ContactSection } from '@/components/sections/ContactSection';
import { ProjectPage } from '@/components/pages/ProjectPage';
import { HowWeWorkPage } from '@/components/pages/HowWeWorkPage';
import { Toasts } from '@/components/ui/Toasts';
import { PROJECTS } from '@/data/projects';
import { useStore } from '@/store/useStore';
import { parseShareFromHash } from '@/utils/shareLink';

const LazyConfiguratorModal = lazy(() =>
  import('@/components/configurator/ConfiguratorModal').then((mod) => ({
    default: mod.ConfiguratorModal,
  })),
);

export function App() {
  const lastShareCode = useRef<string | null>(null);

  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash;
      const state = useStore.getState();

      if (hash.startsWith('#c=')) {
        if (lastShareCode.current === hash) return;
        const shared = parseShareFromHash(hash);
        if (shared) {
          lastShareCode.current = hash;
          state.applyConfig(shared.config);
          state.setActiveProject(shared.projectId);
          state.openConfigurator('facade', shared.projectId);
          state.showToast('Конфигурация из ссылки загружена — проект и цена восстановлены');
          return;
        }
      }

      if (hash.startsWith('#project=')) {
        const id = hash.slice('#project='.length);
        const valid = PROJECTS.find((p) => p.id === id);
        state.setHowWeWork(false);
        state.setProjectPage(valid ? valid.id : PROJECTS[0].id);
        return;
      }

      if (hash === '#how-we-work') {
        state.setHowWeWork(true);
        return;
      }

      state.setProjectPage(null);
      state.setHowWeWork(false);
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  return (
    <div className="min-h-screen bg-ivory font-sans text-obsidian antialiased">
      <a
        href="#projects"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:bg-obsidian focus:px-4 focus:py-3 focus:text-xs focus:text-ivory"
      >
        Перейти к проектам
      </a>
      <Header />
      <main>
        <Hero />
        <Philosophy />
        <Collection />
        <CommercialPackages />
        <ConfiguratorTeaser />
        <Materials />
        <Process />
        <Faq />
        <ContactSection />
      </main>
      <Footer />
      <FloatingCta />
      <ProjectPage />
      <HowWeWorkPage />
      <Suspense fallback={null}>
        <LazyConfiguratorModal />
      </Suspense>
      <Toasts />
    </div>
  );
}

export default App;
