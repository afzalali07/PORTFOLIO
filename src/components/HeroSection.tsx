import React, { useEffect, useState } from 'react';
import { ArrowDown, FileDown, Sparkles } from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolioData';

interface HeroSectionProps {
  onNavigateSection: (id: string) => void;
  onOpenProject: (slug: string) => void;
  onOpenAiConcierge: () => void;
}

const FEATURED_FAN_SLUGS = ['kr-mill', 'documind-ai', 'feedback-ims', 'achuppori'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigateSection,
  onOpenProject,
  onOpenAiConcierge,
}) => {
  const [showSplash, setShowSplash] = useState(true);
  const [istTime, setIstTime] = useState('');
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('IST');
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const fanProjects = FEATURED_FAN_SLUGS.map(
    (slug) => PROJECTS.find((p) => p.slug === slug) ?? PROJECTS[0]
  );

  return (
    <>
      {showSplash && (
        <div
          className="ed-splash"
          onClick={() => setShowSplash(false)}
          role="button"
          tabIndex={0}
          aria-label="Skip intro splash"
        >
          <div className="ed-splash-center">
            <span className="ed-splash-phrase">
              Code into
              <span className="ed-splash-cards" aria-hidden="true">
                {fanProjects.slice(0, 3).map((p, i) => (
                  <img
                    key={p.slug}
                    src={p.screenshots[0].src}
                    alt=""
                    style={{ transform: `rotate(${(i - 1) * 8}deg)` }}
                  />
                ))}
              </span>
              <em>systems that think.</em>
            </span>
          </div>
          <div className="ed-splash-sub">
            {PROFILE.eyebrow} · {PROFILE.location}
          </div>
        </div>
      )}

      <section
        id="home"
        className="ed-hero ed-zone"
        data-section-label="Home"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setHeroParallax({ x: nx, y: ny });
        }}
        onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
      >
        {/* Ambient drifting Navy & Amber atmospheric orbs */}
        <div className="hero-ambient-orbs" aria-hidden="true">
          <span
            className="hero-orb hero-orb-amber"
            style={{
              transform: `translate3d(${heroParallax.x * -28}px, ${heroParallax.y * -22}px, 0)`,
            }}
          />
          <span
            className="hero-orb hero-orb-navy"
            style={{
              transform: `translate3d(${heroParallax.x * 24}px, ${heroParallax.y * 18}px, 0)`,
            }}
          />
        </div>

        <div className="ed-hero-grid">
          {/* Left: Syed editorial intro + CTAs */}
          <div className="ed-hero-intro">
            <div className="ed-availability-pill">
              <span className="ed-pulse-dot" />
              <span>{PROFILE.availability}</span>
            </div>

            <p className="ed-hero-eyebrow">{PROFILE.eyebrow}</p>

            <h1 className="ed-hero-h1">
              {PROFILE.displayFirst} {PROFILE.displayLast}{' '}
              <em className="ed-hero-italic">K A H</em>
            </h1>

            <p className="ed-hero-bio">{PROFILE.heroBio}</p>

            <div className="ed-hero-ctas">
              <button
                type="button"
                className="ed-btn-primary"
                onClick={() => onNavigateSection('work')}
              >
                View my work <ArrowDown size={15} />
              </button>
              <a href={PROFILE.resumeUrl} download className="ed-btn-link">
                Résumé <FileDown size={15} />
              </a>
              <button
                type="button"
                className="ed-btn-ai"
                onClick={onOpenAiConcierge}
              >
                <Sparkles size={14} /> Ask about Afzal
              </button>
            </div>
          </div>

          {/* Center: Syed's fanned 4-card interactive showcase */}
          <div className="ed-hero-fan-wrap">
            <div className="ed-hero-fan" aria-label="Featured project previews">
              {fanProjects.map((project, idx) => (
                <button
                  key={project.slug}
                  type="button"
                  className={`ed-fan-card ed-fan-card-${idx}`}
                  data-cursor={`Inspect ${project.title}`}
                  onClick={() => onOpenProject(project.slug)}
                  aria-label={`Open ${project.title} project`}
                >
                  <div className="ed-fan-card-visual">
                    <img
                      src={project.screenshots[0].src}
                      alt={project.title}
                      loading="eager"
                    />
                    <span className="ed-fan-caption">
                      <strong>{project.title}</strong>
                      <small>{project.badge}</small>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Hari's taped Polaroid photo + live IST clock over grid paper */}
          <div className="ed-hero-polaroid-col">
            <div className="polaroid-grid-backdrop">
              <div
                className="polaroid-card"
                style={{
                  transform: `perspective(800px) rotateX(${(-heroParallax.y * 10).toFixed(2)}deg) rotateY(${(heroParallax.x * 12).toFixed(2)}deg) rotate(2.2deg)`,
                }}
              >
                <div className="polaroid-tape" aria-hidden="true" />
                <div className="polaroid-photo-frame">
                  <img
                    src={PROFILE.portrait}
                    alt={`${PROFILE.fullName} portrait`}
                    className="polaroid-img"
                  />
                </div>
                <div className="polaroid-footer">
                  <span className="polaroid-location">{PROFILE.location}</span>
                  <span className="polaroid-clock">{istTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Syed's oversized bottom editorial wordmark */}
        <div className="ed-hero-wordmark" aria-hidden="true">
          <span>AFZAL</span>
          <span className="ed-hero-wordmark-accent">ALI</span>
        </div>
      </section>
    </>
  );
};
