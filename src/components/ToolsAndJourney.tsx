import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  ChevronDown,
  FileDown,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import {
  CONCEPT_SKILLS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  TOOLS,
  ToolItem,
} from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

const TOOL_CATEGORIES: ToolItem['category'][] = [
  'Programming Languages',
  'Frontend',
  'Backend & APIs',
  'Databases',
  'Generative AI',
  'Tools & DevOps',
];

export const ToolsAndJourney: React.FC = () => {
  const [expandAllTools, setExpandAllTools] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [openEduIdx, setOpenEduIdx] = useState<number | null>(0);

  // Syed's draggable liquid-glass ball physics
  const [ballPos, setBallPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ startX: 0, startY: 0, origX: 0, origY: 0 });

  const row1 = TOOLS.filter((t) => t.row === 1);
  const row2 = TOOLS.filter((t) => t.row === 2);

  const onBallPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: ballPos.x,
      origY: ballPos.y,
    };
  };

  const onBallPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = Math.max(-160, Math.min(160, e.clientX - dragOrigin.current.startX));
    const dy = Math.max(-80, Math.min(80, e.clientY - dragOrigin.current.startY));
    setBallPos({
      x: dragOrigin.current.origX + dx,
      y: dragOrigin.current.origY + dy,
    });
  };

  const onBallPointerUp = () => {
    setDragging(false);
    setBallPos({ x: 0, y: 0 });
  };

  return (
    <>
      {/* Hari's 20% Tools I Build With (Dual-row Marquee + Expandable Grid) */}
      <section
        id="technologies"
        className="tools-section ed-zone"
        data-section-label="Stack"
      >
        <div className="ed-container">
          <div className="tools-panel">
            <div className="tools-panel-header">
              <div>
                <span className="ed-section-kicker">Technical Stack · {TOOLS.length} Tools</span>
                <h2 className="tools-heading">
                  Tools I <em>build</em> with
                </h2>
              </div>

              <label className="tools-toggle">
                <input
                  type="checkbox"
                  checked={expandAllTools}
                  onChange={(e) => setExpandAllTools(e.target.checked)}
                />
                <span>All tools at a glance</span>
              </label>
            </div>

            {!expandAllTools ? (
              <div className="tools-marquee-wrap">
                <div className="tools-marquee-track track-left">
                  {[...row1, ...row1].map((tool, i) => (
                    <div key={`r1-${tool.name}-${i}`} className="tool-chip">
                      <span className="tool-logo-circle">
                        <BrandLogo brand={tool.logo} size={17} />
                      </span>
                      <span className="tool-chip-name">{tool.name}</span>
                    </div>
                  ))}
                </div>
                <div className="tools-marquee-track track-right">
                  {[...row2, ...row2].map((tool, i) => (
                    <div key={`r2-${tool.name}-${i}`} className="tool-chip">
                      <span className="tool-logo-circle">
                        <BrandLogo brand={tool.logo} size={17} />
                      </span>
                      <span className="tool-chip-name">{tool.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="tools-expanded-grid">
                  {TOOL_CATEGORIES.map((category) => (
                    <div key={category} className="tools-cat-card">
                      <h3>{category}</h3>
                      <div className="tools-cat-items">
                        {TOOLS.filter((t) => t.category === category).map((tool) => (
                          <div key={tool.name} className="tool-grid-item">
                            <span className="tool-logo-circle">
                              <BrandLogo brand={tool.logo} size={16} />
                            </span>
                            <span>{tool.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="tools-concepts-bar">
                  <span className="tools-concepts-label">Core Architecture & AI Concepts:</span>
                  <div className="tools-concepts-pills">
                    {CONCEPT_SKILLS.map((skill) => (
                      <span key={skill} className="tools-concept-pill">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Syed's 70% Journey: Draggable Ball, Flip Profile Card, Experience & Education Accordion */}
      <section
        id="journey"
        className="new-journey ed-zone"
        data-section-label="Journey"
      >
        <div className="ed-container">
          <div className="journey-head-row">
            <div>
              <span className="ed-section-kicker">Experience & Education</span>
              <h2 className="journey-title">
                Still curious. <em>Still building.</em>
              </h2>
            </div>

            <div className="drg-ball-stage" title="Drag the liquid-glass sphere">
              <div
                className={`drg-ball ${dragging ? 'is-dragging' : ''}`}
                onPointerDown={onBallPointerDown}
                onPointerMove={onBallPointerMove}
                onPointerUp={onBallPointerUp}
                onPointerCancel={onBallPointerUp}
                style={{
                  transform: `translate3d(${ballPos.x}px, ${ballPos.y}px, 0) scale(${
                    dragging ? 1.12 : 1
                  })`,
                }}
              />
              <span className="drg-ball-hint">Drag me</span>
            </div>
          </div>

          <div className="journey-grid">
            {/* Left: Syed's Interactive 3D Flip Profile Card */}
            <div className="flip-card-col">
              <div
                className={`flip-card ${flipped ? 'is-flipped' : ''}`}
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                aria-label={flipped ? 'Show portrait front' : 'Turn over profile card'}
              >
                <div className="flip-card-inner">
                  <div className="flip-face flip-front">
                    <img src={PROFILE.portrait} alt={PROFILE.fullName} />
                    <div className="flip-front-overlay">
                      <div>
                        <strong>{PROFILE.fullName}</strong>
                        <span>{PROFILE.eyebrow}</span>
                      </div>
                      <span className="flip-icon-pill">
                        <RefreshCw size={14} /> Turn over
                      </span>
                    </div>
                  </div>

                  <div className="flip-face flip-back">
                    <span className="flip-back-kicker">Hello, I’m Afzal.</span>
                    <p>{PROFILE.aboutBio}</p>
                    <ul className="flip-back-list">
                      {PROFILE.flipBackHighlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <span className="flip-back-turn">Turn back ↗</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Internship Card + Single-Open Education Accordion + Link Chips */}
            <div className="journey-right-col">
              <h3 className="journey-subhead">
                From learning how systems work to shipping software that works.
              </h3>

              {/* Internship Block */}
              {EXPERIENCE.map((exp) => (
                <div key={exp.company} className="journey-exp-card">
                  <div className="journey-exp-top">
                    <span className="journey-exp-badge">
                      <Briefcase size={13} /> Internship · {exp.period}
                    </span>
                    <span className="journey-exp-loc">{exp.location}</span>
                  </div>
                  <h4>
                    {exp.role} — <em>{exp.company}</em>
                  </h4>
                  <p>{exp.summary}</p>
                  <div className="journey-exp-tags">
                    {exp.highlights.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              ))}

              {/* Education Accordion */}
              <div className="edu-accordion">
                <div className="edu-accordion-label">
                  <GraduationCap size={15} /> Academic Timeline
                </div>
                {EDUCATION.map((item, idx) => {
                  const isOpen = openEduIdx === idx;
                  return (
                    <div
                      key={item.period}
                      className={`edu-item ${isOpen ? 'is-open' : ''}`}
                    >
                      <button
                        type="button"
                        className="edu-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenEduIdx(isOpen ? null : idx)}
                      >
                        <div className="edu-trigger-left">
                          <span className="edu-period">{item.period}</span>
                          <strong>{item.degree}</strong>
                        </div>
                        <div className="edu-trigger-right">
                          <span className="edu-score-pill">{item.score}</span>
                          <ChevronDown size={17} className="edu-chevron" />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="edu-body">
                          <p className="edu-institution">{item.institution}</p>
                          <p className="edu-detail">{item.detail}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Link Chips */}
              <div className="journey-chips">
                <a href={PROFILE.socials.github} target="_blank" rel="noreferrer">
                  <BrandLogo brand="github" size={15} /> GitHub <ArrowUpRight size={14} />
                </a>
                <a href={PROFILE.socials.linkedin} target="_blank" rel="noreferrer">
                  <BrandLogo brand="linkedin" size={15} /> LinkedIn <ArrowUpRight size={14} />
                </a>
                <a href={PROFILE.socials.leetcode} target="_blank" rel="noreferrer">
                  <BrandLogo brand="leetcode" size={15} /> LeetCode <ArrowUpRight size={14} />
                </a>
                <a href={PROFILE.socials.gfg} target="_blank" rel="noreferrer">
                  <BrandLogo brand="geeksforgeeks" size={15} /> GeeksforGeeks <ArrowUpRight size={14} />
                </a>
                <a href={PROFILE.socials.skillrack} target="_blank" rel="noreferrer">
                  <BrandLogo brand="skillrack" size={15} /> SkillRack <ArrowUpRight size={14} />
                </a>
                <a href={PROFILE.resumeUrl} download className="chip-primary">
                  Résumé <FileDown size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
