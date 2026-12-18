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
  const profileRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

  // Syed's stippled dot-matrix portrait canvas generated from Afzal's actual portrait
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 420;
    const height = 490;
    canvas.width = width;
    canvas.height = height;

    interface Dot {
      x: number;
      y: number;
      ox: number;
      oy: number;
      r: number;
      alpha: number;
    }

    let dots: Dot[] = [];
    let mouse = { x: -999, y: -999 };
    let rafId = 0;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = PROFILE.portrait;
    img.onload = () => {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return;

      // Cover crop portrait cleanly
      const scale = Math.max(width / img.width, height / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (width - dw) / 2;
      const dy = (height - dh) / 2;
      octx.drawImage(img, dx, dy, dw, dh);

      const data = octx.getImageData(0, 0, width, height).data;
      const step = 7;
      const nextDots: Dot[] = [];

      for (let y = 6; y < height - 6; y += step) {
        for (let x = 6; x < width - 6; x += step) {
          const idx = (y * width + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          // Skip near-white studio background so silhouette pops naturally
          if (luma > 0.92) continue;
          const radius = Math.max(0.9, (1 - luma) * 3.1);
          nextDots.push({
            x,
            y,
            ox: x,
            oy: y,
            r: radius,
            alpha: Math.max(0.28, 1 - luma * 0.72),
          });
        }
      }
      dots = nextDots;
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse = {
        x: ((e.clientX - rect.left) / rect.width) * width,
        y: ((e.clientY - rect.top) / rect.height) * height,
      };
    };
    const onLeave = () => {
      mouse = { x: -999, y: -999 };
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 56 && dist > 0.1) {
          const force = (56 - dist) / 56;
          d.x += (dx / dist) * force * 4.5;
          d.y += (dy / dist) * force * 4.5;
        } else {
          d.x += (d.ox - d.x) * 0.14;
          d.y += (d.oy - d.y) * 0.14;
        }
        ctx.fillStyle = `rgba(17, 36, 94, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Build word tokens with inline deep links
  const renderScrollBio = () => {
    const words = PROFILE.aboutBio.split(' ');
    const litCount = Math.ceil(words.length * revealRatio);
    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[.,]/g, '');
      let linkSlug: string | null = null;
      if (clean === 'manufacturing' || clean === 'platforms') linkSlug = 'kr-mill';
      if (clean === 'campus') linkSlug = 'coe-system';
      if (clean === 'rag' || clean === 'pipelines') linkSlug = 'documind-ai';
      if (clean === 'fraud' || clean === 'detection') linkSlug = 'payguard-ai';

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

      {/* Syed's Profile: Stippled Dot-Matrix Portrait + Scroll-Read Bio + 3 Stat Rows */}
      <section
        id="profile"
        ref={profileRef}
        className="ed-profile ed-zone"
        data-section-label="About"
      >
        <div className="ed-profile-grid">
          <div className="ed-dot-portrait-wrap">
            <canvas
              ref={canvasRef}
              className="dot-portrait"
              aria-label="Interactive stippled dot-matrix portrait of Afzal Ali"
            />
            <span className="dot-portrait-hint">Hover to ripple dot matrix</span>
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
