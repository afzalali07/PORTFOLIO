import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Heart,
  LayoutGrid,
  Layers,
  MoreHorizontal,
  Printer,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';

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
  }, [filter]);

  // Sync sticky left panel with whichever project card is centered during scroll
  useEffect(() => {
    if (viewMode !== 'deck') return;
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>('.syed-project-card[data-deck-idx]')
    );
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.deckIdx);
            if (!Number.isNaN(idx)) setDeckIndex(idx);
          }
        }
      },
      { rootMargin: '-38% 0px -45% 0px', threshold: 0.1 }
    );

    cards.forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [viewMode, filter]);

  const activeDeckProject =
    filteredProjects[deckIndex] ?? filteredProjects[0] ?? PROJECTS[0];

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

        {/* Mode 1: Syed's 70% Sticky Left Tagline + Counter + Royal-Blue Card Deck */}
        {viewMode === 'deck' ? (
          <div className="syed-deck-layout">
            <div className="syed-deck-sticky">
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
            </div>

            <div className="syed-deck-cards">
              {filteredProjects.map((project, idx) => {
                const isActive = idx === deckIndex;
                return (
                  <article
                    key={project.slug}
                    data-deck-idx={idx}
                    className={`syed-project-card ${isActive ? 'is-focused' : ''}`}
                    onMouseEnter={() => setDeckIndex(idx)}
                    onClick={() => onOpenProject(project.slug)}
                    data-cursor="View project"
                  >
                    <div className="syed-card-head">
                      <div>
                        <span className="syed-card-index">0{idx + 1}</span>
                        <h4>
                          {project.title} <em>{project.italicPart}</em>
                        </h4>
                      </div>
                      <span className="syed-card-open-pill">
                        {project.screenshots.length} screens <ArrowUpRight size={14} />
                      </span>
                    </div>

                    <div className="syed-card-screen-wrap">
                      <img
                        src={project.screenshots[0].src}
                        alt={`${project.title} preview`}
                        loading="lazy"
                      />
                    </div>

                    {renderInlineDemo(project)}
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          /* Mode 2: Hari's 2-Column Pastel Card Grid with Notched Corner Buttons */
          <div className="hari-work-grid">
            {filteredProjects.map((project) => (
              <article
                key={project.slug}
                className="hari-work-card"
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
                  <Github size={16} />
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
                        <Github size={14} /> GitHub repository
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
                    <Github size={15} /> Source code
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
