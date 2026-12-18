import React, { useEffect, useState } from 'react';
import { Award, FolderOpen, Pause, Play, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementItem,
  CERTIFICATES,
  CertificateItem,
} from '../data/portfolioData';

export const CredentialsAndAwards: React.FC = () => {
  const [certView, setCertView] = useState<'clothesline' | 'cabinet'>('clothesline');
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inspectorCert, setInspectorCert] = useState<CertificateItem | null>(null);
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

  return (
    <>
      {/* Syed's Sky-to-Royal-Blue Certifications + Clothesline + Hari's 3D Cabinet Toggle */}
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

            <div className="certs-controls">
              <div className="certs-view-toggle">
                <button
                  type="button"
                  className={certView === 'clothesline' ? 'is-active' : ''}
                  onClick={() => setCertView('clothesline')}
                >
                  Clothesline
                </button>
                <button
                  type="button"
                  className={certView === 'cabinet' ? 'is-active' : ''}
                  onClick={() => {
                    setCertView('cabinet');
                    setDrawerOpen(true);
                  }}
                >
                  <FolderOpen size={14} /> 3D Cabinet
                </button>
              </div>

              {certView === 'clothesline' && (
                <button
                  type="button"
                  className="certs-pause-btn"
                  onClick={() => setMarqueePaused((p) => !p)}
                  aria-label={marqueePaused ? 'Resume certificates' : 'Pause certificates'}
                >
                  {marqueePaused ? <Play size={14} /> : <Pause size={14} />}
                  <span>{marqueePaused ? 'Resume' : 'Pause'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {certView === 'clothesline' ? (
          <div className="certs-wire-stage">
            <svg
              className="certs-wire"
              viewBox="0 0 1440 110"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,20 Q720,98 1440,20"
                fill="none"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2.5"
              />
            </svg>

            <div className={`certs-marquee-track ${marqueePaused ? 'is-paused' : ''}`}>
              {[...CERTIFICATES, ...CERTIFICATES].map((cert, idx) => (
                <button
                  key={`${cert.id}-${idx}`}
                  type="button"
                  className="cert-hanger-card"
                  data-cursor="View certificate"
                  onClick={() => setActiveCertModal(cert)}
                >
                  <span className="cert-pin" aria-hidden="true" />
                  <div className="cert-thumb-box">
                    <img src={cert.image} alt={cert.title} loading="lazy" />
                  </div>
                  <div className="cert-card-meta">
                    <span className="cert-issuer-tag">
                      {cert.issuer} · {cert.scoreOrBadge}
                    </span>
                    <strong>{cert.title}</strong>
                    <small>
                      {cert.institution} · {cert.period}
                    </small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Hari's 20% 3D Filing Cabinet Drawer inside Certifications */
          <div className="ed-container">
            <div className="cabinet-stage">
              <div className="cabinet-list">
                {CERTIFICATES.map((cert) => (
                  <button
                    key={cert.id}
                    type="button"
                    className={`cabinet-list-row ${
                      inspectorCert?.id === cert.id ? 'is-active' : ''
                    }`}
                    onClick={() => {
                      setDrawerOpen(true);
                      setInspectorCert(cert);
                    }}
                  >
                    <div>
                      <strong>{cert.title}</strong>
                      <span>
                        {cert.issuer} · {cert.institution} · {cert.scoreOrBadge}
                      </span>
                    </div>
                    <span className="cabinet-row-arrow">↗</span>
                  </button>
                ))}
              </div>

              <div className="cabinet-3d-wrap">
                <div className={`cabinet-box ${drawerOpen ? 'is-open' : ''}`}>
                  <div className="cabinet-face">
                    <div className="cabinet-label-plate">CERTIFICATES</div>
                    <span className="cabinet-led" aria-hidden="true" />
                    <button
                      type="button"
                      className="cabinet-handle-btn"
                      onClick={() => setDrawerOpen((d) => !d)}
                    >
                      {drawerOpen ? 'Close drawer' : 'Open drawer'}
                    </button>
                  </div>

                  {drawerOpen && (
                    <div className="cabinet-folders">
                      {CERTIFICATES.slice(0, 6).map((cert, i) => (
                        <button
                          key={cert.id}
                          type="button"
                          className={`cab-folder cab-tab-${cert.tabColor}`}
                          style={{ zIndex: i + 1 }}
                          onClick={() => setInspectorCert(cert)}
                        >
                          <span className="cab-folder-tab">{cert.issuer}</span>
                          <span className="cab-folder-title">{cert.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {inspectorCert && (
                  <div className="cab-inspector-sheet">
                    <div className="cab-inspector-top">
                      <div>
                        <span className="cab-inspector-badge">
                          {inspectorCert.issuer} · {inspectorCert.scoreOrBadge}
                        </span>
                        <h4>{inspectorCert.title}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectorCert(null)}
                        aria-label="Close certificate preview"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <img
                      src={inspectorCert.image}
                      alt={inspectorCert.title}
                      onClick={() => setActiveCertModal(inspectorCert)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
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
                    ? `${activeCertModal.issuer} · ${activeCertModal.institution} · ${activeCertModal.scoreOrBadge}`
                    : `${activeAwardModal!.event} · ${activeAwardModal!.date}`}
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
