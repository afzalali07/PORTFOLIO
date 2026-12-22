import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Command,
  FileDown,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';
import {
  askPortfolioConcierge,
  ConciergeAnswer,
  SUGGESTED_QUESTIONS,
} from '../utils/aiConcierge';

interface CommandPaletteModalProps {
  open: boolean;
  initialMode: 'nav' | 'ai';
  onClose: () => void;
  onNavigateSection: (id: string) => void;
  onOpenProject: (slug: string) => void;
}

const SECTIONS = [
  { id: 'home', label: 'Home & Hero', hint: 'Top' },
  { id: 'profile', label: 'About & Dot Portrait', hint: 'Bio' },
  { id: 'github-activity', label: 'Coding Activity (3D Graph)', hint: 'Stats' },
  { id: 'work', label: 'Selected Work & Demos', hint: '8 Projects' },
  { id: 'technologies', label: 'Tools & Tech Stack', hint: '30+ Tools' },
  { id: 'journey', label: 'Experience & Education', hint: 'Prodigy & NEC' },
  { id: 'credentials', label: 'Certifications', hint: '9 Certs' },
  { id: 'achievements', label: 'Awards & Honors', hint: 'Podiums' },
  { id: 'contact', label: 'Contact & Stationery Note', hint: 'Email' },
];

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  initialMode,
  onClose,
  onNavigateSection,
  onOpenProject,
}) => {
  const [mode, setMode] = useState<'nav' | 'ai'>(initialMode);
  const [query, setQuery] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [aiResult, setAiResult] = useState<ConciergeAnswer>(() =>
    askPortfolioConcierge('')
  );
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filteredProjects = PROJECTS.filter((p) => {
    if (!q) return true;
    return `${p.title} ${p.italicPart ?? ''} ${p.badge} ${p.techStack.join(' ')} ${p.summary}`
      .toLowerCase()
      .includes(q);
  });

  const filteredSections = SECTIONS.filter((s) => {
    if (!q) return true;
    return `${s.label} ${s.hint}`.toLowerCase().includes(q);
  });

  const runAiQuery = (question: string) => {
    setAiInput(question);
    setAiResult(askPortfolioConcierge(question));
  };

  return (
    <div
      className="cmdk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu and AI portfolio concierge"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmdk-panel">
        {/* Mode Switcher Bar */}
        <div className="cmdk-mode-bar">
          <div className="cmdk-mode-tabs">
            <button
              type="button"
              className={`cmdk-tab ${mode === 'nav' ? 'is-active' : ''}`}
              onClick={() => setMode('nav')}
            >
              <Command size={14} /> Quick Navigate
            </button>
            <button
              type="button"
              className={`cmdk-tab ${mode === 'ai' ? 'is-active' : ''}`}
              onClick={() => setMode('ai')}
            >
              <Sparkles size={14} /> Ask Afzal AI
            </button>
          </div>
          <button type="button" className="cmdk-esc-btn" onClick={onClose}>
            <span>Esc</span>
            <X size={14} />
          </button>
        </div>

        {mode === 'nav' ? (
          <>
            <div className="cmdk-search-row">
              <Search size={17} className="cmdk-search-icon" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, sections, skills, or links…"
                className="cmdk-input"
              />
            </div>

            <div className="cmdk-scroll">
              <div className="cmdk-group">
                <div className="cmdk-group-title">Projects ({filteredProjects.length})</div>
                {filteredProjects.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    className="cmdk-item"
                    onClick={() => {
                      onClose();
                      onOpenProject(p.slug);
                    }}
                  >
                    <div>
                      <span className="cmdk-item-title">
                        {p.title} {p.italicPart}
                      </span>
                      <span className="cmdk-item-sub">{p.techStack.slice(0, 3).join(' · ')}</span>
                    </div>
                    <span className="cmdk-item-badge">{p.badge}</span>
                  </button>
                ))}
              </div>

              <div className="cmdk-group">
                <div className="cmdk-group-title">Sections</div>
                {filteredSections.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="cmdk-item"
                    onClick={() => {
                      onClose();
                      onNavigateSection(s.id);
                    }}
                  >
                    <span className="cmdk-item-title">{s.label}</span>
                    <span className="cmdk-item-badge">{s.hint}</span>
                  </button>
                ))}
              </div>

              <div className="cmdk-group">
                <div className="cmdk-group-title">Links & Actions</div>
                <a
                  href={PROFILE.resumeUrl}
                  download
                  className="cmdk-item"
                  onClick={onClose}
                >
                  <span className="cmdk-item-title">Download Résumé (PDF)</span>
                  <FileDown size={15} />
                </a>
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="cmdk-item"
                >
                  <span className="cmdk-link-left">
                    <BrandLogo brand="github" size={16} />
                    <span className="cmdk-item-title">GitHub (@{PROFILE.socials.githubHandle})</span>
                  </span>
                  <ArrowUpRight size={15} />
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="cmdk-item"
                >
                  <span className="cmdk-link-left">
                    <BrandLogo brand="linkedin" size={16} />
                    <span className="cmdk-item-title">LinkedIn Profile</span>
                  </span>
                  <ArrowUpRight size={15} />
                </a>
                <a
                  href={PROFILE.socials.leetcode}
                  target="_blank"
                  rel="noreferrer"
                  className="cmdk-item"
                >
                  <span className="cmdk-link-left">
                    <BrandLogo brand="leetcode" size={16} />
                    <span className="cmdk-item-title">LeetCode (@{PROFILE.socials.leetcodeHandle})</span>
                  </span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </>
        ) : (
          <div className="cmdk-ai-pane">
            <form
              className="cmdk-ai-form"
              onSubmit={(e) => {
                e.preventDefault();
                runAiQuery(aiInput);
              }}
            >
              <Bot size={18} className="cmdk-ai-bot-icon" />
              <input
                ref={inputRef}
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask about Afzal’s RAG projects, Spring Boot APIs, 9.54 CGPA, or certs…"
                className="cmdk-input"
              />
              <button type="submit" className="cmdk-ai-send" aria-label="Ask AI">
                <Send size={15} />
              </button>
            </form>

            <div className="cmdk-ai-chips">
              {SUGGESTED_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  className="cmdk-ai-chip"
                  onClick={() => runAiQuery(sq)}
                >
                  {sq}
                </button>
              ))}
            </div>

            <div className="cmdk-ai-response">
              <div className="cmdk-ai-response-label">
                <Sparkles size={13} /> Grounded Portfolio Answer
              </div>
              <p className="cmdk-ai-answer">{aiResult.answer}</p>
              <div className="cmdk-ai-citations">
                {aiResult.citations.map((c) =>
                  c.actionType === 'resume' ? (
                    <a
                      key={c.label}
                      href={c.target}
                      download
                      className="cmdk-citation-pill"
                    >
                      {c.label} ↗
                    </a>
                  ) : (
                    <button
                      key={c.label}
                      type="button"
                      className="cmdk-citation-pill"
                      onClick={() => {
                        onClose();
                        if (c.actionType === 'project') {
                          onOpenProject(c.target);
                        } else {
                          onNavigateSection(c.target);
                        }
                      }}
                    >
                      {c.label} →
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
