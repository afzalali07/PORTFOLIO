import React, { useEffect, useState } from 'react';
import { Award, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementItem,
  CERTIFICATES,
} from '../data/portfolioData';
import { CertificateRing } from './CertificateRing';

export const CredentialsAndAwards: React.FC = () => {
  const [activeAwardModal, setActiveAwardModal] = useState<AchievementItem | null>(null);

  useEffect(() => {
    if (!activeAwardModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveAwardModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeAwardModal]);

  return (
    <>
      {/* Certificates: a 3D ring to spin and open */}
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
          <CertificateRing />
        </div>
      </section>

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

      {/* Award High-Resolution Modal */}
      {activeAwardModal && (
        <div
          className="cred-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveAwardModal(null);
            }
          }}
        >
          <div className="cred-modal-card">
            <div className="cred-modal-top">
              <div>
                <span className="cred-modal-sub">
                  {`${activeAwardModal.event} | ${activeAwardModal.date}`}
                </span>
                <h3>
                  {activeAwardModal.title}
                </h3>
                  <p className="cred-modal-org">{activeAwardModal.organizer}</p>
              </div>

              <button
                type="button"
                className="cred-modal-close"
                onClick={() => {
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
                  activeAwardModal.image
                }
                alt={
                  activeAwardModal.title
                }
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
