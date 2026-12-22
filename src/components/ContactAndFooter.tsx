import React, { useMemo, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Eraser, FileDown, PenTool, Send } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

interface ContactAndFooterProps {
  onNavigateSection: (id: string) => void;
}

export const ContactAndFooter: React.FC<ContactAndFooterProps> = ({
  onNavigateSection,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  // Interactive SVG Signature Pad
  const [paths, setPaths] = useState<string[]>([]);
  const [drawing, setDrawing] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    []
  );

  const getSvgPoint = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 300;
    const y = ((e.clientY - rect.top) / rect.height) * 90;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrawing(true);
    const pt = getSvgPoint(e);
    setPaths((prev) => [...prev, `M ${pt}`]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    const pt = getSvgPoint(e);
    setPaths((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      copy[copy.length - 1] = `${copy[copy.length - 1]} L ${pt}`;
      return copy;
    });
  };

  const handlePointerUp = () => setDrawing(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) return;

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nReply-To: ${email.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  // Pen position moves subtly across the ruled paper as user types
  const penOffset = Math.min(28, (name.length + message.length) * 0.35);

  return (
    <>
      <div className="new-contact-wrap">
        <section
          id="contact"
          className="contact-section ed-zone"
          data-section-label="Contact"
        >
          <div className="ed-container">
            <div className="contact-head">
              <span className="ed-section-kicker">Get In Touch</span>
              <h2 className="contact-title">
                Let’s talk about <em>your project.</em>
              </h2>
            </div>

            <div className="contact-grid">
              {/* Left Form Card */}
              <form className="contact-form-card" onSubmit={handleSubmit}>
                <div className="contact-form-head">
                  <h3>Contact {PROFILE.displayFirst}</h3>
                  <span>{PROFILE.availability}</span>
                </div>

                <label className="contact-field">
                  <span>Your name</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="Alex Mercer"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSent(false);
                    }}
                  />
                </label>

                <label className="contact-field">
                  <span>Email address</span>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    placeholder="alex@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSent(false);
                    }}
                  />
                </label>

                <label className="contact-field">
                  <div className="contact-field-row">
                    <span>Message</span>
                    <small>{message.length} / 5000</small>
                  </div>
                  <textarea
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={4}
                    placeholder="Tell me about the role, system, or AI workflow you are building..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setSent(false);
                    }}
                  />
                </label>

                {/* Signature Drawing Pad */}
                <div className="sig-pad-wrap">
                  <div className="sig-pad-header">
                    <span>
                      <PenTool size={13} /> Optional Signature
                    </span>
                    <div className="sig-pad-actions">
                      {paths.length > 0 && (
                        <>
                          <span className="sig-signed-badge">
                            <Check size={12} /> Signed
                          </span>
                          <button
                            type="button"
                            onClick={() => setPaths([])}
                            className="sig-clear-btn"
                          >
                            <Eraser size={12} /> Clear
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <svg
                    ref={svgRef}
                    viewBox="0 0 300 90"
                    className="sig-svg-pad"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                  >
                    {paths.length === 0 && (
                      <text
                        x="150"
                        y="50"
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="13"
                      >
                        Sign here with mouse or touch
                      </text>
                    )}
                    {paths.map((d, idx) => (
                      <path
                        key={idx}
                        d={d}
                        fill="none"
                        stroke="#132852"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </svg>
                </div>

                <button type="submit" className="contact-submit-btn">
                  {sent ? (
                    <>
                      <Check size={16} /> Mail client opened!
                    </>
                  ) : (
                    <>
                      Send message <Send size={15} />
                    </>
                  )}
                </button>

                <p className="contact-direct-line">
                  Or email directly at{' '}
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                </p>
              </form>

              {/* Right: Syed's Interactive Stationery Envelope & Live Cursive Note Preview */}
              <div className="stationery-stage" aria-label="Live stationery note preview">
                <div className="envelope-back">
                  <div className="envelope-flap" />

                  <div className="note-paper">
                    <div className="note-paper-header">
                      <span className="note-label">Contact note</span>
                      <span className="note-date">{todayFormatted}</span>
                    </div>

                    <div className="note-lines">
                      <div className="note-row">
                        <small>To:</small>
                        <span className="note-ink">Afzal Ali K A H</span>
                      </div>
                      <div className="note-row">
                        <small>From:</small>
                        <span className="note-ink">
                          {name.trim() || 'Your name appears here...'}
                        </span>
                      </div>
                      <div className="note-row">
                        <small>Reply to:</small>
                        <span className="note-ink">
                          {email.trim() || 'you@domain.com'}
                        </span>
                      </div>
                      <div className="note-message-area">
                        <p className="note-ink">
                          {message.trim() ||
                            'Start typing in the form on the left and watch your message take shape in blue ink on ruled stationery.'}
                        </p>
                      </div>

                      {paths.length > 0 && (
                        <div className="note-sig-mirror">
                          <svg viewBox="0 0 300 90">
                            {paths.map((d, idx) => (
                              <path
                                key={idx}
                                d={d}
                                fill="none"
                                stroke="#132852"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            ))}
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Stylized Fountain Pen */}
                    <div
                      className="fountain-pen"
                      style={{
                        transform: `translate(${penOffset}px, ${penOffset * 0.45}px) rotate(-28deg)`,
                      }}
                      aria-hidden="true"
                    >
                      <div className="pen-barrel" />
                      <div className="pen-collar" />
                      <div className="pen-nib" />
                    </div>
                  </div>

                  <div className="envelope-pocket" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Syed's Giant Dark Reveal Footer + Hari's Subtle Wave Edge */}
      <footer className="ed-footer">
        <div className="ed-footer-spotlight" aria-hidden="true" />

        <div className="ed-container ed-footer-inner">
          <div className="ed-footer-wordmark">
            {PROFILE.displayFirst} <span>{PROFILE.displayLast}</span>
          </div>

          <div className="ed-footer-cols">
            <div>
              <h4>About</h4>
              <p className="ed-footer-bio">
                {PROFILE.eyebrow} building institutional ERPs, production workflows, and
                citation-grounded Generative AI applications.
              </p>
              <div className="ed-footer-socials">
                <a href={PROFILE.socials.github} target="_blank" rel="noreferrer">
                  <BrandLogo brand="github" size={14} invertDark /> GitHub <ArrowUpRight size={13} />
                </a>
                <a href={PROFILE.socials.linkedin} target="_blank" rel="noreferrer">
                  <BrandLogo brand="linkedin" size={14} /> LinkedIn <ArrowUpRight size={13} />
                </a>
                <a href={PROFILE.socials.leetcode} target="_blank" rel="noreferrer">
                  <BrandLogo brand="leetcode" size={14} /> LeetCode <ArrowUpRight size={13} />
                </a>
                <a href={PROFILE.socials.gfg} target="_blank" rel="noreferrer">
                  <BrandLogo brand="geeksforgeeks" size={14} /> GFG <ArrowUpRight size={13} />
                </a>
                <a href={PROFILE.socials.skillrack} target="_blank" rel="noreferrer">
                  <BrandLogo brand="skillrack" size={14} /> SkillRack <ArrowUpRight size={13} />
                </a>
              </div>
            </div>

            <div>
              <h4>Explore</h4>
              <ul className="ed-footer-links">
                {[
                  ['Work', 'work'],
                  ['Stack', 'technologies'],
                  ['About', 'profile'],
                  ['Activity', 'github-activity'],
                  ['Journey', 'journey'],
                  ['Certifications', 'credentials'],
                  ['Achievements', 'achievements'],
                  ['Contact', 'contact'],
                ].map(([label, id]) => (
                  <li key={id}>
                    <button type="button" onClick={() => onNavigateSection(id)}>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4>Direct</h4>
              <ul className="ed-footer-direct">
                <li>
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                </li>
                <li>
                  <a href={PROFILE.resumeUrl} download>
                    Résumé PDF <FileDown size={14} />
                  </a>
                </li>
                <li>{PROFILE.location}</li>
                <li>{PROFILE.originCity}</li>
              </ul>
            </div>
          </div>

          <div className="ed-footer-bottom">
            <span>© {new Date().getFullYear()} {PROFILE.fullName}</span>
            <button
              type="button"
              className="ed-back-top"
              onClick={() => onNavigateSection('home')}
            >
              Back to top <ArrowUp size={14} />
            </button>
          </div>
        </div>

        {/* Hari's subtle animated SVG sine-wave layers along footer base */}
        <div className="footer-water" aria-hidden="true">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="wave-layer w1">
            <path d="M0,42 C240,76 480,10 720,42 C960,74 1200,12 1440,42 L1440,80 L0,80 Z" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="wave-layer w2">
            <path d="M0,52 C320,16 640,78 960,44 C1180,22 1320,62 1440,46 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </footer>
    </>
  );
};
