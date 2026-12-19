import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Pause } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATES,
  PROFILE,
  PROJECTS,
} from '../data/portfolioData';

interface StatementAndProfileProps {
  onOpenProject: (slug: string) => void;
  onNavigateSection: (id: string) => void;
}

const REEL_SLUGS = ['kr-mill', 'documind-ai', 'payguard-ai', 'achuppori'];

export const StatementAndProfile: React.FC<StatementAndProfileProps> = ({
  onOpenProject,
  onNavigateSection,
}) => {
  const [reelIndex, setReelIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [revealRatio, setRevealRatio] = useState(0.45);
  const [lensTilt, setLensTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 40, hovered: false });
  const profileRef = useRef<HTMLElement | null>(null);

  const reelProjects = REEL_SLUGS.map(
    (s) => PROJECTS.find((p) => p.slug === s) ?? PROJECTS[0]
  );
  const activeReel = reelProjects[reelIndex];

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setReelIndex((prev) => (prev + 1) % reelProjects.length);
    }, 3400);
    return () => clearInterval(id);
  }, [playing, reelProjects.length]);

  // Syed's scroll-illuminated word-by-word reveal
  useEffect(() => {
    const onScroll = () => {
      if (!profileRef.current) return;
      const rect = profileRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = (vh * 0.85 - rect.top) / (rect.height * 0.65);
      setRevealRatio(Math.max(0.25, Math.min(1, progress)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLensMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setLensTilt({
      rx: (0.5 - ny) * 11,
      ry: (nx - 0.5) * 13,
      gx: nx * 100,
      gy: ny * 100,
      hovered: true,
    });
  };

  const resetLens = () => {
    setLensTilt({ rx: 0, ry: 0, gx: 50, gy: 40, hovered: false });
  };

  // Build word tokens with inline deep links
  const renderScrollBio = () => {
    const words = PROFILE.aboutBio.split(' ');
    const litCount = Math.ceil(words.length * revealRatio);
    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[.,—]/g, '');
      let linkSlug: string | null = null;
      if (clean === 'institutional') linkSlug = 'feedback-ims';
      if (clean === 'erp') linkSlug = 'coe-system';
      if (clean === 'production' || clean === 'management') linkSlug = 'kr-mill';
      if (clean === 'document' || clean === 'assistants') linkSlug = 'documind-ai';
      if (clean === 'pre-payment' || clean === 'safety') linkSlug = 'payguard-ai';

      const isLit = idx <= litCount;
      if (linkSlug) {
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <button
              type="button"
              className={`ab-word ab-word-link ${isLit ? 'is-lit' : ''}`}
              onClick={() => onOpenProject(linkSlug!)}
            >
              {word}
            </button>{' '}
          </React.Fragment>
        );
      }
      return (
        <React.Fragment key={`${word}-${idx}`}>
          <span className={`ab-word ${isLit ? 'is-lit' : ''}`}>{word}</span>{' '}
        </React.Fragment>
      );
    });
  };

  return (
    <>
      {/* Syed's Editorial Statement Showcase Reel */}
      <section className="ed-statement ed-zone" data-section-label="Showcase">
        <div className="ed-statement-head">
          <p className="ed-eyebrow-muted">Flagship Engineering Reel</p>
          <h2 className="ed-statement-title">
            Turning complex workflows into{' '}
            <span className="ed-statement-chip">{activeReel.badge}</span> systems that scale.
          </h2>
        </div>

        <div className="ed-reel-frame">
          <div className="ed-reel-chrome">
            <div className="ed-reel-dots">
              <span />
              <span />
              <span />
            </div>
            <span className="ed-reel-url">
              {activeReel.liveUrl ?? activeReel.githubUrl}
            </span>
            <button
              type="button"
              className="ed-reel-toggle"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause showcase reel' : 'Play showcase reel'}
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              <span>{playing ? 'Auto-playing' : 'Paused'}</span>
            </button>
          </div>

          <div className="ed-reel-viewport">
            <img
              src={activeReel.screenshots[0].src}
              alt={`${activeReel.title} showcase`}
              className="ed-reel-img"
            />
            <div className="ed-reel-overlay">
              <div>
                <h3>
                  {activeReel.title} <em>{activeReel.italicPart}</em>
                </h3>
                <p>{activeReel.tagline}</p>
              </div>
              <button
                type="button"
                className="ed-reel-cta"
                onClick={() => onOpenProject(activeReel.slug)}
              >
                See the work <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="ed-reel-tabs">
            {reelProjects.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                className={`ed-reel-tab ${idx === reelIndex ? 'is-active' : ''}`}
                onClick={() => {
                  setReelIndex(idx);
                  setPlaying(false);
                }}
              >
                <span>0{idx + 1}</span>
                <strong>
                  {p.title} {p.italicPart}
                </strong>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Profile: 3D Depth-Tilt Portrait Lens + Scroll-Read Bio + 3 Stat Rows */}
      <section
        id="profile"
        ref={profileRef}
        className="ed-profile ed-zone"
        data-section-label="About"
      >
        <div className="ed-profile-grid">
          <div className="ed-dot-portrait-wrap">
            <div
              className="profile-lens-stage"
              onMouseMove={handleLensMove}
              onMouseLeave={resetLens}
            >
              <div className="profile-lens-aura" aria-hidden="true" />
              <div
                className={`profile-lens-card ${lensTilt.hovered ? 'is-hovered' : ''}`}
                style={{
                  transform: `perspective(950px) rotateX(${lensTilt.rx}deg) rotateY(${lensTilt.ry}deg) scale(${
                    lensTilt.hovered ? 1.025 : 1
                  })`,
                }}
              >
                <img
                  src={PROFILE.profilePortrait}
                  alt={`${PROFILE.fullName} portrait`}
                  className="profile-lens-img"
                />
                <div
                  className="profile-lens-sheen"
                  style={{
                    background: `radial-gradient(circle at ${lensTilt.gx}% ${lensTilt.gy}%, rgba(251, 191, 36, 0.24), transparent 58%)`,
                  }}
                  aria-hidden="true"
                />
                <span className="lens-corner lc-tl" aria-hidden="true" />
                <span className="lens-corner lc-tr" aria-hidden="true" />
                <span className="lens-corner lc-bl" aria-hidden="true" />
                <span className="lens-corner lc-br" aria-hidden="true" />
                <div className="profile-lens-badge">
                  <strong>{PROFILE.displayFirst} {PROFILE.displayLast}</strong>
                  <span>{PROFILE.location}</span>
                </div>
              </div>
            </div>
            <span className="dot-portrait-hint">Move cursor for 3D depth tilt</span>
          </div>

          <div className="ed-profile-copy">
            <span className="ed-section-kicker">Profile & Philosophy</span>
            <p className="ed-profile-lede">{renderScrollBio()}</p>
          </div>
        </div>

        {/* 3 Full-Width Count Rows (Syed's signature link rows) */}
        <div className="ed-stat-rows">
          <button
            type="button"
            className="ed-stat-row"
            onClick={() => onNavigateSection('work')}
          >
            <div className="ed-stat-left">
              <span className="ed-stat-label">Projects</span>
              <span className="ed-stat-count">{PROJECTS.length}</span>
            </div>
            <div className="ed-stat-thumbs" aria-hidden="true">
              {PROJECTS.slice(0, 3).map((p, i) => (
                <img
                  key={p.slug}
                  src={p.screenshots[0].src}
                  alt=""
                  style={{ transform: `rotate(${(i - 1) * 6}deg)` }}
                />
              ))}
            </div>
            <ArrowRight size={20} className="ed-stat-arrow" />
          </button>

          <button
            type="button"
            className="ed-stat-row"
            onClick={() => onNavigateSection('credentials')}
          >
            <div className="ed-stat-left">
              <span className="ed-stat-label">Certificates</span>
              <span className="ed-stat-count">{CERTIFICATES.length}</span>
            </div>
            <div className="ed-stat-thumbs" aria-hidden="true">
              {CERTIFICATES.slice(0, 3).map((c, i) => (
                <img
                  key={c.id}
                  src={c.image}
                  alt=""
                  style={{ transform: `rotate(${(i - 1) * 6}deg)` }}
                />
              ))}
            </div>
            <ArrowRight size={20} className="ed-stat-arrow" />
          </button>

          <button
            type="button"
            className="ed-stat-row"
            onClick={() => onNavigateSection('achievements')}
          >
            <div className="ed-stat-left">
              <span className="ed-stat-label">Awards & Honors</span>
              <span className="ed-stat-count">{ACHIEVEMENTS.length}</span>
            </div>
            <div className="ed-stat-thumbs" aria-hidden="true">
              {ACHIEVEMENTS.map((a, i) => (
                <img
                  key={a.id}
                  src={a.image}
                  alt=""
                  style={{ transform: `rotate(${(i - 1) * 6}deg)` }}
                />
              ))}
            </div>
            <ArrowRight size={20} className="ed-stat-arrow" />
          </button>
        </div>
      </section>
    </>
  );
};
