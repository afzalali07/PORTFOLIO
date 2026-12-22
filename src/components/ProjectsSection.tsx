import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  LayoutGrid,
  Layers,
  MoreHorizontal,
  Pause,
  Play,
  Printer,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

interface ProjectsSectionProps {
  activeModalSlug: string | null;
  onOpenProject: (slug: string) => void;
  onCloseProject: () => void;
}

const CATEGORIES = [
  'All',
  'Full Stack',
  'Generative AI',
  'IoT & Campus',
  'Backend & Security',
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

/* ---------------- Hari-inspired Inline Interactive Micro-Demos ---------------- */
const AchupporiMiniDemo: React.FC = () => {
  const [stage, setStage] = useState<'idle' | 'copying' | 'ready'>('idle');
  const [receiptOpen, setReceiptOpen] = useState(false);

  const startCopier = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (stage === 'copying') return;
    setStage('copying');
    setTimeout(() => setStage('ready'), 950);
  };

  return (
    <div className="micro-demo-box" onClick={(e) => e.stopPropagation()}>
      <div className="micro-printer">
        <div className="micro-printer-top">
          <span className="micro-lcd">
            {stage === 'idle' && 'READY · OTP #4829'}
            {stage === 'copying' && 'PRINTING...'}
            {stage === 'ready' && 'TAKE COPY ✓'}
          </span>
          <button type="button" className="micro-btn" onClick={startCopier}>
            <Printer size={13} /> {stage === 'ready' ? 'Print again' : 'Start copier'}
          </button>
        </div>
        {stage === 'ready' && (
          <div className="micro-receipt">
            <span>ACHUPPORI · NEC KIOSK · 4 PAGES</span>
            <button
              type="button"
              className="micro-receipt-btn"
              onClick={() => setReceiptOpen(true)}
            >
              View printed receipt
            </button>
          </div>
        )}
      </div>

      {receiptOpen && (
        <div className="micro-modal-overlay" onClick={() => setReceiptOpen(false)}>
          <div className="micro-modal-card" onClick={(e) => e.stopPropagation()}>
            <h4>Achuppori Print Receipt</h4>
            <p>Station: CSE Block Kiosk #02 · File: 24104087_Hall_Ticket.pdf</p>
            <p>Pages: 4 (A4 Duplex) · Status: Released via OTP #4829</p>
            <div className="micro-modal-actions">
              <button type="button" onClick={() => window.print()}>
                Print / Save PDF
              </button>
              <button type="button" onClick={() => setReceiptOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PayGuardMiniDemo: React.FC = () => {
  const [amount, setAmount] = useState(4200);
  const [velocity, setVelocity] = useState(2);

  // Simulated Isolation Forest anomaly scoring
  const rawScore = Math.min(0.98, +(amount / 48000 + velocity * 0.085).toFixed(2));
  const verdict = rawScore >= 0.72 ? 'BLOCK' : rawScore >= 0.45 ? 'FLAG' : 'ALLOW';

  return (
    <div className="micro-demo-box" onClick={(e) => e.stopPropagation()}>
      <div className="micro-demo-head">
        <span>
          {verdict === 'ALLOW' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />} Isolation
          Forest Simulator
        </span>
        <span className={`verdict-pill verdict-${verdict.toLowerCase()}`}>
          {verdict} · {Math.round(rawScore * 100)}% risk
        </span>
      </div>
      <div className="micro-sliders">
        <label>
          <span>Amount: ₹{amount.toLocaleString('en-IN')}</span>
          <input
            type="range"
            min={500}
            max={40000}
            step={500}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </label>
        <label>
          <span>Tx / 10 min: {velocity}</span>
          <input
            type="range"
            min={1}
            max={9}
            value={velocity}
            onChange={(e) => setVelocity(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
};

const DocumindMiniDemo: React.FC = () => {
  const [preset, setPreset] = useState<'summary' | 'table'>('summary');

  return (
    <div className="micro-demo-box" onClick={(e) => e.stopPropagation()}>
      <div className="micro-demo-head">
        <span>
          <Bot size={14} /> RAG Query Preview
        </span>
        <div className="micro-tab-pair">
          <button
            type="button"
            className={preset === 'summary' ? 'is-active' : ''}
            onClick={() => setPreset('summary')}
          >
            Entities
          </button>
          <button
            type="button"
            className={preset === 'table' ? 'is-active' : ''}
            onClick={() => setPreset('table')}
          >
            Excel Chart
          </button>
        </div>
      </div>
      <p className="micro-rag-output">
        {preset === 'summary'
          ? '→ Extracted 4 warehouse entities & AGWS routing rules from SMPREPORT1.docx [Citation: Page 4, ChromaDB score 0.91]'
          : '→ Parsed 12-month workbook columns, generated summary bar chart & validated via 29 pytest API assertions [Sheet: Q4_Metrics]'}
      </p>
    </div>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  activeModalSlug,
  onOpenProject,
  onCloseProject,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');
  const [deckIndex, setDeckIndex] = useState(0);
  const [screenIndex, setScreenIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [deckHover, setDeckHover] = useState(false);
  const [spreadOpen, setSpreadOpen] = useState(false);
  const [spreadPinned, setSpreadPinned] = useState(false);
  const leaveTimerRef = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [likesMap, setLikesMap] = useState<Record<string, { count: number; liked: boolean }>>(() => {
    try {
      const saved = localStorage.getItem('afzal_project_likes');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    const init: Record<string, { count: number; liked: boolean }> = {};
    PROJECTS.forEach((p, idx) => {
      init[p.slug] = { count: 14 + idx * 3, liked: false };
    });
    return init;
  });

  const filteredProjects =
    filter === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(filter));

  useEffect(() => {
    setDeckIndex(0);
    setScreenIndex(0);
  }, [filter]);

  useEffect(() => {
    setScreenIndex(0);
  }, [deckIndex]);

  const activeDeckProject =
    filteredProjects[deckIndex] ?? filteredProjects[0] ?? PROJECTS[0];

  const isDeckSpread = spreadOpen || spreadPinned;

  const handleStageEnter = () => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setDeckHover(true);
    if (window.innerWidth > 1040) {
      setSpreadOpen(true);
    }
  };

  const handleStageLeave = () => {
    resetCardTilt();
    leaveTimerRef.current = window.setTimeout(() => {
      setSpreadOpen(false);
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  // Auto-cycle screenshots inside the active Deck card
  useEffect(() => {
    if (viewMode !== 'deck' || deckHover || isDeckSpread || activeModalSlug) return;
    const totalShots = activeDeckProject.screenshots.length;
    if (totalShots <= 1) return;
    const id = setInterval(() => {
      setScreenIndex((s) => (s + 1) % totalShots);
    }, 1900);
    return () => clearInterval(id);
  }, [viewMode, deckHover, isDeckSpread, activeModalSlug, activeDeckProject]);

  // Auto-advance the 3D card deck smoothly when Auto-Play is on and user isn't hovering
  useEffect(() => {
    if (
      viewMode !== 'deck' ||
      !autoCycle ||
      deckHover ||
      isDeckSpread ||
      activeModalSlug ||
      filteredProjects.length <= 1
    ) {
      return;
    }
    const id = setInterval(() => {
      setDeckIndex((i) => (i + 1) % filteredProjects.length);
    }, 4400);
    return () => clearInterval(id);
  }, [viewMode, autoCycle, deckHover, isDeckSpread, activeModalSlug, filteredProjects.length]);

  const handleCardPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 7,
      ry: (nx - 0.5) * 9,
      gx: nx * 100,
      gy: ny * 100,
    });
  };

  const resetCardTilt = () => {
    setDeckHover(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const modalProject: ProjectItem | undefined = activeModalSlug
    ? PROJECTS.find((p) => p.slug === activeModalSlug)
    : undefined;

  useEffect(() => {
    setOptionsOpen(false);
  }, [activeModalSlug]);

  useEffect(() => {
    if (!modalProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseProject();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [modalProject, onCloseProject]);

  const toggleLike = (slug: string) => {
    setLikesMap((prev) => {
      const curr = prev[slug] ?? { count: 12, liked: false };
      const next = {
        ...prev,
        [slug]: {
          count: curr.liked ? curr.count - 1 : curr.count + 1,
          liked: !curr.liked,
        },
      };
      try {
        localStorage.setItem('afzal_project_likes', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const renderInlineDemo = (project: ProjectItem) => {
    if (project.interactiveDemo === 'achuppori') return <AchupporiMiniDemo />;
    if (project.interactiveDemo === 'payguard') return <PayGuardMiniDemo />;
    if (project.interactiveDemo === 'documind') return <DocumindMiniDemo />;
    return null;
  };

  return (
    <section id="work" className="folio-index ed-zone" data-section-label="Work">
      <div className="ed-container">
        {/* Header + Hari's Category Filter Pills + View Mode Toggle */}
        <div className="work-top-bar">
          <div>
            <span className="ed-section-kicker">Selected Work · {PROJECTS.length} Systems</span>
            <h2 className="work-heading">
              Production ERPs, campus automation & <em>applied AI.</em>
            </h2>
          </div>

          <div className="work-controls-right">
            <div className="work-filters" role="group" aria-label="Filter projects by category">
              {CATEGORIES.map((cat) => {
                const count =
                  cat === 'All'
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.categories.includes(cat)).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`work-filter-pill ${filter === cat ? 'is-active' : ''}`}
                    onClick={() => setFilter(cat)}
                  >
                    {cat} <span>{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="work-view-switch" role="group" aria-label="Layout view">
              <button
                type="button"
                className={viewMode === 'deck' ? 'is-active' : ''}
                onClick={() => setViewMode('deck')}
                title="Syed Editorial Deck"
              >
                <Layers size={14} /> Deck
              </button>
              <button
                type="button"
                className={viewMode === 'grid' ? 'is-active' : ''}
                onClick={() => setViewMode('grid')}
                title="Hari Pastel Grid"
              >
                <LayoutGrid size={14} /> Grid
              </button>
            </div>
          </div>
        </div>

        {/* Continuous gliding project ticker ribbon */}
        <div className="work-ticker-wrap" aria-label="Quick project ticker">
          <div className="work-ticker-track">
            {[...filteredProjects, ...filteredProjects].map((p, i) => {
              const realIdx = i % filteredProjects.length;
              const isCurr = viewMode === 'deck' && realIdx === deckIndex;
              return (
                <button
                  key={`${p.slug}-${i}`}
                  type="button"
                  className={`work-ticker-item ${isCurr ? 'is-current' : ''}`}
                  onClick={() => {
                    if (viewMode === 'deck') {
                      setDeckIndex(realIdx);
                    } else {
                      onOpenProject(p.slug);
                    }
                  }}
                >
                  <span className="work-ticker-num">0{realIdx + 1}</span>
                  <span>
                    {p.title} <em>{p.italicPart}</em>
                  </span>
                  <small>{p.badge}</small>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode 1: Interactive 3D Stacked Card Deck with Live Screenshot Cycling */}
        {viewMode === 'deck' ? (
          <div className="syed-deck-layout">
            <div className="syed-deck-sticky">
              <div className="syed-deck-progress-track" aria-hidden="true">
                <div
                  className="syed-deck-progress-fill"
                  style={{
                    width: `${((deckIndex + 1) / Math.max(1, filteredProjects.length)) * 100}%`,
                  }}
                />
              </div>

              <div key={activeDeckProject.slug} className="syed-deck-copy-anim">
                <span className="syed-deck-badge">{activeDeckProject.badge}</span>
                <h3 className="syed-deck-title">
                  {activeDeckProject.title}{' '}
                  {activeDeckProject.italicPart && <em>{activeDeckProject.italicPart}</em>}
                </h3>
                <p className="syed-deck-tagline">{activeDeckProject.tagline}</p>
                <p className="syed-deck-summary">{activeDeckProject.summary}</p>

                <div className="syed-deck-tags">
                  {activeDeckProject.techStack.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>

              <div className="syed-deck-nav">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() =>
                    setDeckIndex(
                      (i) => (i - 1 + filteredProjects.length) % filteredProjects.length
                    )
                  }
                >
                  <ArrowLeft size={16} />
                </button>
                <span className="syed-deck-counter">
                  {deckIndex + 1} of {filteredProjects.length}
                </span>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() =>
                    setDeckIndex((i) => (i + 1) % filteredProjects.length)
                  }
                >
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="syed-deck-inspect-btn"
                  onClick={() => onOpenProject(activeDeckProject.slug)}
                >
                  Inspect <ArrowUpRight size={14} />
                </button>
              </div>

              <div className="syed-deck-mode-row">
                <button
                  type="button"
                  className={`syed-autoplay-pill syed-fanall-pill ${isDeckSpread ? 'is-running' : ''}`}
                  onClick={() => setSpreadPinned((s) => !s)}
                  title="Fan out all projects side-by-side"
                >
                  <LayoutGrid size={12} />
                  <span>{isDeckSpread ? 'Spread' : 'Fan All'}</span>
                </button>
                <button
                  type="button"
                  className={`syed-autoplay-pill ${autoCycle && !deckHover && !isDeckSpread ? 'is-running' : ''}`}
                  onClick={() => setAutoCycle((a) => !a)}
                  title={autoCycle ? 'Pause auto-cycling' : 'Resume auto-cycling'}
                >
                  {autoCycle ? <Pause size={12} /> : <Play size={12} />}
                  <span>{autoCycle ? (deckHover || isDeckSpread ? 'Paused' : 'Auto') : 'Manual'}</span>
                </button>
              </div>

              {/* Animated countdown bar showing live cycle progress */}
              {autoCycle && !deckHover && !isDeckSpread && !activeModalSlug && (
                <div key={`sweep-${deckIndex}`} className="syed-cycle-bar">
                  <div className="syed-cycle-bar-fill" />
                </div>
              )}

              {/* Quick-jump project dots */}
              <div className="syed-deck-dots" aria-label="Jump to project">
                {filteredProjects.map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    className={`syed-deck-dot ${idx === deckIndex ? 'is-active' : ''}`}
                    onClick={() => setDeckIndex(idx)}
                    title={`${p.title} ${p.italicPart ?? ''}`}
                    aria-label={`Select ${p.title}`}
                  />
                ))}
              </div>
            </div>

            <div
              className={`syed-deck-stage ${isDeckSpread ? 'is-spread' : 'syed-stage-float'}`}
              onMouseEnter={handleStageEnter}
              onMouseLeave={handleStageLeave}
            >
              {filteredProjects.map((project, idx) => {
                const total = filteredProjects.length;
                const rel = (idx - deckIndex + total) % total;
                const isFront = rel === 0;
                const isBackCard = rel > 0 && rel <= 3;

                // Spread grid geometry (all filtered cards broadly visible side-by-side on hover)
                const cols = total <= 2 ? total : total <= 4 ? 2 : 4;
                const rows = Math.ceil(total / cols);
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                const gapPctX = 2.2;
                const gapPctY = 3.6;
                const cardW = (100 - gapPctX * (cols - 1)) / cols;
                const cardH = (100 - gapPctY * (rows - 1)) / rows;
                const spreadLeft = col * (cardW + gapPctX);
                const spreadTop = row * (cardH + gapPctY);

                // Stacked deck geometry when idle
                const depth = rel === 0 ? 0 : isBackCard ? rel : 4;
                const translateY = depth * 18;
                const translateX = depth * 24;
                const scale = 1 - depth * 0.03;
                const rotate = depth === 0 ? 0 : depth % 2 === 1 ? 2.2 : -1.6;
                const opacity = rel === 0 ? 1 : isBackCard ? Math.max(0.45, 1 - depth * 0.2) : 0;

                const cardStyle: React.CSSProperties = isDeckSpread
                  ? {
                      left: `${spreadLeft}%`,
                      top: `${spreadTop}%`,
                      width: `${cardW}%`,
                      height: `${cardH}%`,
                      right: 'auto',
                      transform:
                        idx === deckIndex
                          ? 'translate3d(0, 0, 0) scale(1.025)'
                          : 'translate3d(0, 0, 0) scale(1)',
                      zIndex: idx === deckIndex ? 35 : 10 + idx,
                      opacity: 1,
                      pointerEvents: 'auto',
                    }
                  : isFront
                  ? {
                      transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(0, 0, 0) scale(1)`,
                      zIndex: 30,
                      opacity: 1,
                    }
                  : {
                      transform: `perspective(1100px) translate3d(${translateX}px, ${translateY}px, ${-depth * 30}px) rotate(${rotate}deg) scale(${scale})`,
                      zIndex: 30 - depth,
                      opacity,
                      pointerEvents: isBackCard ? 'auto' : 'none',
                    };

                const activeShot =
                  !isDeckSpread && isFront
                    ? project.screenshots[screenIndex % project.screenshots.length]
                    : project.screenshots[0];

                return (
                  <article
                    key={project.slug}
                    data-deck-idx={idx}
                    style={cardStyle}
                    className={`syed-project-card syed-stacked-card ${
                      isDeckSpread
                        ? `is-spread-card ${idx === deckIndex ? 'is-focused' : ''}`
                        : isFront
                        ? 'is-focused'
                        : 'is-peeking'
                    }`}
                    onMouseEnter={() => {
                      if (isDeckSpread) {
                        setDeckIndex(idx);
                      } else if (isFront) {
                        setDeckHover(true);
                      }
                    }}
                    onMouseMove={(e) => {
                      if (!isDeckSpread && isFront) handleCardPointerMove(e);
                    }}
                    onClick={() => {
                      if (isDeckSpread || isFront) {
                        onOpenProject(project.slug);
                      } else {
                        setDeckIndex(idx);
                      }
                    }}
                    data-cursor={isDeckSpread || isFront ? 'View project' : 'Bring to front'}
                  >
                    {!isDeckSpread && isFront && (
                      <div
                        className="syed-card-glint"
                        style={{
                          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251, 191, 36, 0.2), transparent 55%)`,
                        }}
                        aria-hidden="true"
                      />
                    )}

                    <div className="syed-card-head">
                      <div>
                        <span className="syed-card-index">0{idx + 1}</span>
                        <h4>
                          {project.title} <em>{project.italicPart}</em>
                        </h4>
                      </div>
                      <span className="syed-card-open-pill">
                        {isDeckSpread
                          ? project.badge
                          : isFront
                          ? `Screen ${(screenIndex % project.screenshots.length) + 1}/${
                              project.screenshots.length
                            }`
                          : `${project.screenshots.length} screens`}{' '}
                        <ArrowUpRight size={14} />
                      </span>
                    </div>

                    <div className="syed-card-screen-wrap">
                      <img
                        key={activeShot.src}
                        src={activeShot.src}
                        alt={`${project.title} preview`}
                        className={!isDeckSpread && isFront ? 'syed-screen-kenburns' : ''}
                        loading="lazy"
                      />
                    </div>

                    {!isDeckSpread && isFront && project.screenshots.length > 1 && (
                      <div
                        className="syed-screen-dots"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.screenshots.map((shot, sIdx) => (
                          <button
                            key={shot.src}
                            type="button"
                            className={
                              sIdx === screenIndex % project.screenshots.length
                                ? 'is-active'
                                : ''
                            }
                            onClick={() => setScreenIndex(sIdx)}
                            aria-label={`View screen ${sIdx + 1}`}
                          />
                        ))}
                      </div>
                    )}

                    {!isDeckSpread && isFront && renderInlineDemo(project)}
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          /* Mode 2: Hari's 2-Column Pastel Card Grid with Staggered Reveal & Notched Buttons */
          <div key={filter} className="hari-work-grid">
            {filteredProjects.map((project, idx) => (
              <article
                key={project.slug}
                className="hari-work-card hari-card-reveal"
                style={{ animationDelay: `${idx * 60}ms` }}
                onClick={() => onOpenProject(project.slug)}
              >
                <div
                  className="hari-card-surface"
                  style={{ backgroundColor: project.accentPastel }}
                >
                  <span className="hari-card-badge">{project.badge}</span>
                  <img
                    src={project.screenshots[0].src}
                    alt={`${project.title} preview`}
                    loading="lazy"
                    className="hari-card-img"
                  />
                  <button
                    type="button"
                    className="hari-card-notch-btn"
                    aria-label={`Inspect ${project.title}`}
                  >
                    <ArrowUpRight size={17} />
                  </button>
                </div>

                <div className="hari-card-body">
                  <h3>
                    {project.title} <em>{project.italicPart}</em>
                  </h3>
                  <p>{project.summary}</p>
                  <div className="hari-card-pills">
                    {project.techStack.slice(0, 4).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  {renderInlineDemo(project)}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Syed's Signature Royal-Blue Project Modal (#project/<slug>) */}
      {modalProject && (
        <div
          className="cin-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${modalProject.title} project details`}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseProject();
          }}
        >
          <div className="cin-card">
            <div className="cin-topbar">
              <div className="cin-topbar-left">
                {modalProject.liveUrl && (
                  <a
                    href={modalProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cin-icon-btn"
                    title="Open live deployment"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
                <a
                  href={modalProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cin-icon-btn"
                  title="View GitHub repository"
                >
                  <BrandLogo brand="github" size={16} invertDark />
                </a>
              </div>

              <div className="cin-topbar-right">
                <div className="cin-options-wrap">
                  <button
                    type="button"
                    className="cin-icon-btn"
                    aria-label="Project options"
                    onClick={() => setOptionsOpen((v) => !v)}
                  >
                    <MoreHorizontal size={17} />
                  </button>

                  {optionsOpen && (
                    <div className="cin-options-dropdown">
                      <button
                        type="button"
                        onClick={() => toggleLike(modalProject.slug)}
                      >
                        <Heart
                          size={14}
                          fill={likesMap[modalProject.slug]?.liked ? '#ef4444' : 'none'}
                          color={likesMap[modalProject.slug]?.liked ? '#ef4444' : 'currentColor'}
                        />
                        <span>
                          Like ({likesMap[modalProject.slug]?.count ?? 14})
                        </span>
                      </button>
                      {modalProject.liveUrl && (
                        <a
                          href={modalProject.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink size={14} /> Open live preview
                        </a>
                      )}
                      <a
                        href={modalProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <BrandLogo brand="github" size={14} /> GitHub repository
                      </a>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="cin-close-btn"
                  aria-label="Close project modal"
                  onClick={onCloseProject}
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="cin-scroll">
              <div className="cin-header-block">
                <span className="cin-badge">{modalProject.badge}</span>
                <h2 className="cin-title">
                  {modalProject.title}{' '}
                  {modalProject.italicPart && <em>{modalProject.italicPart}</em>}
                </h2>
                <p className="cin-summary">{modalProject.summary}</p>

                <div className="cin-actions-row">
                  {modalProject.liveUrl && (
                    <a
                      href={modalProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cin-live-pill"
                    >
                      View live project <ArrowUpRight size={15} />
                    </a>
                  )}
                  <a
                    href={modalProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cin-repo-pill"
                  >
                    <BrandLogo brand="github" size={15} invertDark /> Source code
                  </a>
                  <button
                    type="button"
                    className={`cin-like-pill ${
                      likesMap[modalProject.slug]?.liked ? 'is-liked' : ''
                    }`}
                    onClick={() => toggleLike(modalProject.slug)}
                  >
                    <Heart
                      size={14}
                      fill={likesMap[modalProject.slug]?.liked ? 'currentColor' : 'none'}
                    />
                    <span>{likesMap[modalProject.slug]?.count ?? 14}</span>
                  </button>
                </div>

                <div className="cin-tech-row">
                  {modalProject.techStack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <ul className="cin-highlights">
                  {modalProject.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>

                {renderInlineDemo(modalProject)}
              </div>

              <div className="cin-gallery">
                {modalProject.screenshots.map((shot, idx) => (
                  <figure key={shot.src} className="cin-browser-frame">
                    <div className="cin-browser-bar">
                      <div className="cin-browser-dots">
                        <span />
                        <span />
                        <span />
                      </div>
                      <figcaption>
                        Screen 0{idx + 1} — {shot.caption}
                      </figcaption>
                    </div>
                    <img src={shot.src} alt={shot.caption} loading="lazy" />
                  </figure>
                ))}
              </div>

              <div className="cin-footer-nav">
                <button
                  type="button"
                  onClick={() => {
                    const idx = PROJECTS.findIndex((p) => p.slug === modalProject.slug);
                    const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
                    onOpenProject(prev.slug);
                  }}
                >
                  <ChevronLeft size={16} /> Previous project
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = PROJECTS.findIndex((p) => p.slug === modalProject.slug);
                    const next = PROJECTS[(idx + 1) % PROJECTS.length];
                    onOpenProject(next.slug);
                  }}
                >
                  Next project <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
