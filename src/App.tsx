import React, { useCallback, useEffect, useState } from 'react';
import { NavbarAndIsland } from './components/NavbarAndIsland';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { HeroSection } from './components/HeroSection';
import { StatementAndProfile } from './components/StatementAndProfile';
import { CodingActivitySection } from './components/CodingActivitySection';
import { ProjectsSection } from './components/ProjectsSection';
import { ToolsAndJourney } from './components/ToolsAndJourney';
import { CredentialsAndAwards } from './components/CredentialsAndAwards';
import { ContactAndFooter } from './components/ContactAndFooter';
import {
  CustomCursorAndSpotlight,
  useScrollMotionEngine,
} from './components/MotionEffects';
import { PROJECTS } from './data/portfolioData';

export const App: React.FC = () => {
  useScrollMotionEngine();
  const [activeSectionLabel, setActiveSectionLabel] = useState('Home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdMode, setCmdMode] = useState<'nav' | 'ai'>('nav');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);

  // Sync hash routing for #project/<slug>
  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h.startsWith('#project/')) {
        const slug = h.replace('#project/', '').trim();
        if (PROJECTS.some((p) => p.slug === slug)) {
          setActiveProjectSlug(slug);
          return;
        }
      }
      setActiveProjectSlug(null);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdMode('nav');
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll progress bar & active section tracker for Dynamic Island
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? window.scrollY / docHeight : 0);

      const zones = Array.from(
        document.querySelectorAll<HTMLElement>('.ed-zone[data-section-label]')
      );
      let current = 'Home';
      const triggerY = window.innerHeight * 0.36;
      for (const zone of zones) {
        const rect = zone.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = zone.dataset.sectionLabel || current;
        }
      }
      setActiveSectionLabel(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const move = () => el.scrollIntoView({ behavior: 'instant', block: 'start' });
      const documentWithTransition = document as Document & {
        startViewTransition?: (callback: () => void) => { finished: Promise<void> };
      };
      if (documentWithTransition.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        documentWithTransition.startViewTransition(move);
      } else {
        document.documentElement.classList.add('is-transitioning-section');
        window.setTimeout(move, 180);
        window.setTimeout(() => document.documentElement.classList.remove('is-transitioning-section'), 760);
      }
    }
  }, []);

  const openProject = useCallback((slug: string) => {
    setActiveProjectSlug(slug);
    window.history.replaceState(null, '', `#project/${slug}`);
  }, []);

  const closeProject = useCallback(() => {
    setActiveProjectSlug(null);
    window.history.replaceState(null, '', '#work');
  }, []);

  return (
    <div className="portfolio-root">
      <CustomCursorAndSpotlight />
      <NavbarAndIsland
        activeSectionLabel={activeSectionLabel}
        scrollProgress={scrollProgress}
        onOpenCommandMenu={(mode = 'nav') => {
          setCmdMode(mode);
          setCmdOpen(true);
        }}
        onNavigateSection={navigateSection}
      />

      <main className="portfolio-main">
        <HeroSection
          onNavigateSection={navigateSection}
          onOpenProject={openProject}
          onOpenAiConcierge={() => {
            setCmdMode('ai');
            setCmdOpen(true);
          }}
        />

        <StatementAndProfile
          onOpenProject={openProject}
          onNavigateSection={navigateSection}
        />

        <CodingActivitySection />

        <ProjectsSection
          activeModalSlug={activeProjectSlug}
          onOpenProject={openProject}
          onCloseProject={closeProject}
        />

        <ToolsAndJourney />

        <CredentialsAndAwards />
      </main>

      <ContactAndFooter onNavigateSection={navigateSection} />

      <CommandPaletteModal
        open={cmdOpen}
        initialMode={cmdMode}
        onClose={() => setCmdOpen(false)}
        onNavigateSection={navigateSection}
        onOpenProject={openProject}
      />
    </div>
  );
};

export default App;
