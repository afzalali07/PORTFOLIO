import React, { useEffect, useRef, useState } from 'react';
import { Award, ArrowLeft, ArrowRight, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementItem,
  CERTIFICATES,
  CertificateItem,
} from '../data/portfolioData';

export const CredentialsAndAwards: React.FC = () => {
  const [activeCertIndex, setActiveCertIndex] = useState(0);
  const activeCert = CERTIFICATES[activeCertIndex];
  const touchStartX = useRef<number | null>(null);
  const [activeCertModal, setActiveCertModal] = useState<CertificateItem | null>(null);
  const [activeAwardModal, setActiveAwardModal] = useState<AchievementItem | null>(null);

  useEffect(() => {
    if (!activeCertModal && !activeAwardModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveCertModal(null);
        setActiveAwardModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCertModal, activeAwardModal]);

  useEffect(() => {
    const timer = window.setInterval(() => setActiveCertIndex((index) => (index + 1) % CERTIFICATES.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setActiveCertIndex((index) => (index + 1) % CERTIFICATES.length);
      if (event.key === 'ArrowLeft') setActiveCertIndex((index) => (index - 1 + CERTIFICATES.length) % CERTIFICATES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      {/* Syed's Sky-to-Royal-Blue Certifications + Credential orbit */}
      <section
        id="credentials"
        className="certs ed-zone"
        data-section-label="Certifications"
      >
        <div className="ed-container">
          <div className="certs-header">
            <div>
              <span className="certs-kicker">Verified Credentials · {CERTIFICATES.length}</span>
              <h2 className="certs-heading">Certifications</h2>
            </div>
          </div>
          <div className="cert-orbit-layout" onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { const end = event.changedTouches[0]?.clientX; if (touchStartX.current !== null && end !== undefined && Math.abs(end - touchStartX.current) > 42) setActiveCertIndex((index) => (index + (end < touchStartX.current! ? 1 : -1) + CERTIFICATES.length) % CERTIFICATES.length); touchStartX.current = null; }}>
            <div className="cert-orbit" aria-label="Select a credential">
              <div className="cert-orbit-ring" aria-hidden="true" />
              {CERTIFICATES.map((cert, index) => {
                const angle = (index / CERTIFICATES.length) * Math.PI * 2 - Math.PI / 2;
                const radius = 38;
                const isActive = index === activeCertIndex;
                return (
                  <button key={cert.id} type="button" className={`cert-orbit-node ${isActive ? 'is-active' : ''}`}
                    style={{ '--orbit-x': `${50 + Math.cos(angle) * radius}%`, '--orbit-y': `${50 + Math.sin(angle) * radius}%`, '--node-delay': `${index * 90}ms` } as React.CSSProperties}
                    onClick={() => setActiveCertIndex(index)} aria-label={`Show ${cert.title}`} aria-pressed={isActive}>
                    <img src={cert.image} alt="" loading="lazy" /><span>{String(index + 1).padStart(2, '0')}</span>
                  </button>
                );
              })}
              <div className="cert-orbit-core" aria-hidden="true"><Award size={27} /></div>
            </div>
            <article className="cert-feature-card" key={activeCert.id}>
              <button className="cert-feature-image" type="button" onClick={() => setActiveCertModal(activeCert)} aria-label={`View full ${activeCert.title} certificate`}>
                <img src={activeCert.image} alt={activeCert.title} /><span>Open credential <ArrowRight size={14} /></span>
              </button>
              <div className="cert-feature-copy">
                <span className="cert-feature-count">CREDENTIAL {String(activeCertIndex + 1).padStart(2, '0')} / {String(CERTIFICATES.length).padStart(2, '0')}</span>
                <span className="cert-issuer-tag">{activeCert.issuer} · {activeCert.scoreOrBadge}</span>
                <h3>{activeCert.title}</h3><p>{activeCert.institution} <span>·</span> {activeCert.period}</p>
                <div className="cert-feature-controls">
                  <button type="button" onClick={() => setActiveCertIndex((activeCertIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length)} aria-label="Previous credential"><ArrowLeft size={16} /> Previous</button>
                  <div className="cert-progress-dots">{CERTIFICATES.map((cert, index) => <button key={cert.id} type="button" className={index === activeCertIndex ? 'is-active' : ''} onClick={() => setActiveCertIndex(index)} aria-label={`Credential ${index + 1}`} />)}</div>
                  <button type="button" onClick={() => setActiveCertIndex((activeCertIndex + 1) % CERTIFICATES.length)} aria-label="Next credential">Next <ArrowRight size={16} /></button>
                </div>
              </div>
            </article>
          </div>
        </div>      </section>

      {/* Syed's Achievements: 3D Cloud Pedestal Pillars */}
      <section
        id="achievements"
        className="feats ed-zone"
        data-section-label="Achievements"
      >
        <div className="ed-container">
          <div className="feats-header">
            <span className="certs-kicker">Competitions & Hackathons</span>
            <h2 className="feats-heading">
              First place, national podiums & <em>hackathons.</em>
            </h2>
          </div>

          <div className="feats-pillars-grid">
            {ACHIEVEMENTS.map((award) => (
              <button
                key={award.id}
                type="button"
                className="feat-pillar-card"
                onClick={() => setActiveAwardModal(award)}
                data-cursor="Inspect award"
              >
                <div className="feat-rank">
                  <span className="feat-rank-num">{award.rankNumber}</span>
                  {award.rankSuffix && (
                    <span className="feat-rank-suf">{award.rankSuffix}</span>
                  )}
                </div>
                <div className="feat-pillar-body">
                  <h3>{award.title}</h3>
                  <p>{award.organizer}</p>
                  <span className="feat-date">
                    <Award size={13} /> {award.date}
                  </span>
                </div>
                <div className="feat-pillar-thumb">
                  <img src={award.image} alt={award.title} loading="lazy" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Cloud Bank Layer */}
        <div className="feats-clouds" aria-hidden="true">
          <div className="cloud-puff c1" />
          <div className="cloud-puff c2" />
          <div className="cloud-puff c3" />
          <div className="cloud-puff c4" />
        </div>
      </section>

      {/* Shared Certificate / Award High-Resolution Modal */}
      {(activeCertModal || activeAwardModal) && (
        <div
          className="cred-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveCertModal(null);
              setActiveAwardModal(null);
            }
          }}
        >
          <div className="cred-modal-card">
            <div className="cred-modal-top">
              <div>
                <span className="cred-modal-sub">
                  {activeCertModal
                    ? `${activeCertModal.issuer} | ${activeCertModal.institution} | ${activeCertModal.scoreOrBadge}`
                    : `${activeAwardModal!.event} | ${activeAwardModal!.date}`}
                </span>
                <h3>
                  {activeCertModal ? activeCertModal.title : activeAwardModal!.title}
                </h3>
                {activeAwardModal && (
                  <p className="cred-modal-org">{activeAwardModal.organizer}</p>
                )}
              </div>

              <button
                type="button"
                className="cred-modal-close"
                onClick={() => {
                  setActiveCertModal(null);
                  setActiveAwardModal(null);
                }}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="cred-modal-img-wrap">
              <img
                src={
                  activeCertModal ? activeCertModal.image : activeAwardModal!.image
                }
                alt={
                  activeCertModal ? activeCertModal.title : activeAwardModal!.title
                }
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
