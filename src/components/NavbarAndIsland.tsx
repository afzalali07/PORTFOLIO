import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Sparkles, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface NavbarAndIslandProps {
  activeSectionLabel: string;
  scrollProgress: number;
  onOpenCommandMenu: (initialMode?: 'nav' | 'ai') => void;
  onNavigateSection: (id: string) => void;
}

export const NavbarAndIsland: React.FC<NavbarAndIslandProps> = ({
  activeSectionLabel,
  scrollProgress,
  onOpenCommandMenu,
  onNavigateSection,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const eyeLeftRef = useRef<SVGCircleElement | null>(null);
  const eyeRightRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Hari's cursor-tracking pupil physics inside the Dynamic Island
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const updatePupil = (pupil: SVGCircleElement | null) => {
        if (!pupil) return;
        const svg = pupil.ownerSVGElement;
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
        const dist = Math.min(2.3, Math.hypot(e.clientX - cx, e.clientY - cy) / 90);
        pupil.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`;
      };
      updatePupil(eyeLeftRef.current);
      updatePupil(eyeRightRef.current);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const navLinks = [
    { label: 'Work', id: 'work' },
    { label: 'Stack', id: 'technologies' },
    { label: 'About', id: 'profile' },
    { label: 'Journey', id: 'journey' },
    { label: 'Certifications', id: 'credentials' },
    { label: 'Achievements', id: 'achievements' },
    { label: 'Contact', id: 'contact' },
  ];

  const handleLinkClick = (id: string) => {
    setMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      {/* Hari's hairline scroll progress bar */}
      <div
        id="scroll-progress"
        style={{ transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
        aria-hidden="true"
      />

      <header className={`ed-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="ed-header-inner">
          {/* Left brand */}
          <a
            href="#home"
            className="ed-brand"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('home');
            }}
          >
            <span className="ed-brand-monogram">{PROFILE.monogram}</span>
            <span className="ed-brand-name">
              {PROFILE.displayFirst} {PROFILE.displayLast}
            </span>
          </a>

          {/* Center Dynamic Island (Hari's tracker eye + Syed's floating pill + AI trigger) */}
          <div className="island-cluster">
            <button
              type="button"
              className="dynamic-island"
              onClick={() => onOpenCommandMenu('nav')}
              aria-label="Open command menu (Ctrl+K)"
              title="Open Command Menu (Ctrl+K)"
            >
              <span className="island-eye-wrap" aria-hidden="true">
                <svg className="tracker-eye" viewBox="0 0 32 18" width="26" height="15">
                  <ellipse cx="9" cy="9" rx="6.5" ry="6.5" fill="#fff" />
                  <circle ref={eyeLeftRef} cx="9" cy="9" r="3" fill="#0d1736" className="eye-pupil" />
                  <ellipse cx="23" cy="9" rx="6.5" ry="6.5" fill="#fff" />
                  <circle ref={eyeRightRef} cx="23" cy="9" r="3" fill="#0d1736" className="eye-pupil" />
                </svg>
              </span>
              <span className="island-section-label">{activeSectionLabel}</span>
              <kbd className="island-kbd">⌘K</kbd>
            </button>

            <button
              type="button"
              className="island-ai-btn"
              onClick={() => onOpenCommandMenu('ai')}
              title="Ask Afzal's Portfolio AI"
            >
              <Sparkles size={13} />
              <span>Ask AI</span>
            </button>
          </div>

          {/* Right actions (Syed's Let's talk + hamburger drawer trigger) */}
          <div className="ed-header-actions">
            <a
              href="#contact"
              className="ed-talk-pill"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('contact');
              }}
            >
              Let’s talk <span aria-hidden="true">→</span>
            </a>
            <button
              type="button"
              className="ed-menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Syed's full-screen royal-blue menu drawer */}
      {menuOpen && (
        <div className="ed-drawer-overlay" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div className="ed-drawer-top">
            <span className="ed-drawer-brand">
              {PROFILE.displayFirst} {PROFILE.displayLast}
            </span>
            <div className="ed-drawer-top-right">
              <button
                type="button"
                className="ed-drawer-ai-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCommandMenu('ai');
                }}
              >
                <Sparkles size={14} /> Ask Portfolio AI
              </button>
              <button
                type="button"
                className="ed-drawer-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <nav className="ed-drawer-nav">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ed-drawer-link"
                onClick={() => handleLinkClick(item.id)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={28} />
              </button>
            ))}
          </nav>

          <div className="ed-drawer-footer">
            <div>
              <span className="ed-drawer-meta-label">Location</span>
              <p>{PROFILE.location}</p>
            </div>
            <div>
              <span className="ed-drawer-meta-label">Status</span>
              <p>{PROFILE.availability}</p>
            </div>
            <div>
              <span className="ed-drawer-meta-label">Direct</span>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
