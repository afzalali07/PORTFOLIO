import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Award, X } from 'lucide-react';
import { CERTIFICATES, CertificateItem } from '../data/portfolioData';

const COUNT = CERTIFICATES.length;
const STEP = 360 / COUNT;
const DEAL_MS = 2300;

const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2);
const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

interface OpenCertificate {
  cert: CertificateItem;
  card: HTMLElement;
}

/** Full-size view: the certificate flies out of the ring, turns once and lands flat. */
const CertificateViewer: React.FC<OpenCertificate & { onClosed: () => void }> = ({
  cert,
  card,
  onClosed,
}) => {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  // Closed to clicks until it has landed: a tap's follow-up click would shut it again.
  const closing = useRef(true);

  const fly = useCallback(
    (opening: boolean) => {
      const paper = paperRef.current!;
      const to = paper.getBoundingClientRect();
      const from = card.getBoundingClientRect();
      const x = from.left + from.width / 2 - (to.left + to.width / 2);
      const y = from.top + from.height / 2 - (to.top + to.height / 2);
      const frames = [
        { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}) rotateY(-360deg)` },
        { transform: 'translate(0, 0) scale(1) rotateY(0deg)' },
      ];
      const reduced = prefersReducedMotion();
      const options: KeyframeAnimationOptions = {
        duration: reduced ? 1 : opening ? 950 : 600,
        easing: opening ? 'cubic-bezier(0.2, 0.9, 0.25, 1)' : 'cubic-bezier(0.5, 0, 0.2, 1)',
        fill: 'both',
      };
      const fade = [{ opacity: 0 }, { opacity: 1 }];
      backdropRef.current!.animate(opening ? fade : fade.reverse(), options);
      return paper.animate(opening ? frames : frames.reverse(), options);
    },
    [card]
  );

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    fly(false).finished.then(onClosed, onClosed);
  }, [fly, onClosed]);

  useLayoutEffect(() => {
    const image = paperRef.current!.querySelector('img')!;
    let live = true;
    paperRef.current!.style.visibility = 'hidden';
    // Measure only once the image has its real size.
    image.decode().catch(() => undefined).then(() => {
      if (!live) return;
      paperRef.current!.style.visibility = '';
      card.style.visibility = 'hidden';
      fly(true).finished.then(() => {
        closing.current = false;
      }, () => undefined);
    });
    closeRef.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      live = false;
      card.style.visibility = '';
      card.focus({ preventScroll: true });
      document.body.style.overflow = overflow;
    };
  }, [card, fly]);

  return createPortal(
    <div
      className="cv"
      role="dialog"
      aria-modal="true"
      aria-label={`${cert.title} certificate`}
      onClick={close}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
        // The close button is the only control, so focus stays on it.
        if (e.key === 'Tab') e.preventDefault();
      }}
    >
      <div className="cv-backdrop" ref={backdropRef} />
      <div className="cv-paper" ref={paperRef} onClick={(e) => e.stopPropagation()}>
        <img src={cert.image} alt={`${cert.title} certificate`} />
        <div className="cr-back" aria-hidden="true">
          <Award />
        </div>
      </div>
      <button type="button" className="cv-close" ref={closeRef} aria-label="Close certificate">
        <X size={22} />
      </button>
    </div>,
    document.body
  );
};

export const CertificateRing: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [front, setFront] = useState(0);
  const [opened, setOpened] = useState<OpenCertificate | null>(null);

  // The ring is moved outside React so dragging never re-renders the cards.
  const motion = useRef({
    angle: 0,
    target: 0,
    velocity: 0,
    dealStart: 0,
    dealt: false,
    dragging: false,
    lastX: 0,
    lastTime: 0,
    travelled: 0,
    pressed: -1,
    raf: 0,
    front: 0,
  });

  const draw = useCallback((now: number) => {
    const m = motion.current;
    const ring = ringRef.current;
    if (!ring) return;

    const progress = m.dealt ? 1 : m.dealStart ? Math.min(1, (now - m.dealStart) / DEAL_MS) : 0;
    if (progress === 1) m.dealt = true;
    const spread = easeInOut(progress);

    if (!m.dragging) {
      m.velocity = (m.velocity + (m.target - m.angle) * 0.018) * 0.82;
      m.angle += m.velocity;
      if (Math.abs(m.target - m.angle) < 0.02 && Math.abs(m.velocity) < 0.02) {
        m.angle = m.target;
        m.velocity = 0;
      }
    }

    const radius = (cardsRef.current[0]?.offsetWidth ?? 400) * 1.62;
    const spin = m.angle + (1 - spread) * 220;
    ring.style.transform = `translateZ(${-radius}px) rotateX(-7deg) rotateY(${spin}deg)`;

    cardsRef.current.forEach((card, i) => {
      if (!card) return;
      const around = i * STEP * spread;
      const lift = (1 - spread) * (i - COUNT / 2) * 7;
      card.style.transform = `rotateY(${around}deg) translateZ(${radius * spread + (1 - spread) * i * 3}px) translateY(${lift}px)`;
      const depth = (1 - Math.cos(((around + spin) * Math.PI) / 180)) / 2;
      card.style.setProperty('--shade', (depth * 0.72).toFixed(3));
    });

    const nextFront = mod(Math.round(-m.angle / STEP));
    if (nextFront !== m.front) {
      m.front = nextFront;
      setFront(nextFront);
    }

    const moving = m.dragging || m.velocity !== 0 || m.angle !== m.target || (m.dealStart > 0 && !m.dealt);
    m.raf = moving ? requestAnimationFrame(draw) : 0;
  }, []);

  const wake = useCallback(() => {
    if (!motion.current.raf) motion.current.raf = requestAnimationFrame(draw);
  }, [draw]);

  const turnTo = useCallback(
    (angle: number) => {
      const m = motion.current;
      m.target = angle;
      if (prefersReducedMotion()) {
        m.angle = angle;
        m.velocity = 0;
      }
      wake();
    },
    [wake]
  );

  const turnBy = (steps: number) =>
    turnTo((Math.round(motion.current.target / STEP) - steps) * STEP);

  const showCard = (i: number) => {
    let steps = mod(i - motion.current.front);
    if (steps > COUNT / 2) steps -= COUNT;
    if (steps === 0) {
      const card = cardsRef.current[i];
      if (card) setOpened({ cert: CERTIFICATES[i], card });
    } else turnBy(steps);
  };

  useEffect(() => {
    const stage = stageRef.current!;
    const m = motion.current;
    if (prefersReducedMotion()) m.dealt = true;
    draw(performance.now());

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!m.dealt) m.dealStart = performance.now();
        wake();
      },
      { threshold: 0.35 }
    );
    observer.observe(stage);
    const resize = new ResizeObserver(wake);
    resize.observe(stage);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, [draw, wake]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const m = motion.current;
    const card = (e.target as HTMLElement).closest<HTMLElement>('.cr-card');
    m.pressed = card ? Number(card.dataset.index) : -1;
    m.dragging = true;
    m.travelled = 0;
    m.velocity = 0;
    m.lastX = e.clientX;
    m.lastTime = e.timeStamp;
    e.currentTarget.setPointerCapture(e.pointerId);
    wake();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (m.dragging) {
      const dx = e.clientX - m.lastX;
      const width = cardsRef.current[0]?.offsetWidth ?? 400;
      const turned = (dx / width) * STEP * 0.95;
      const elapsed = Math.max(1, e.timeStamp - m.lastTime);
      m.angle += turned;
      m.velocity = m.velocity * 0.4 + ((turned / elapsed) * 16) * 0.6;
      m.travelled += Math.abs(dx);
      m.lastX = e.clientX;
      m.lastTime = e.timeStamp;
      return;
    }
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    // Tilt the front certificate and slide its foil sheen towards the cursor.
    const rect = e.currentTarget.getBoundingClientRect();
    const style = e.currentTarget.style;
    style.setProperty('--px', ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
    style.setProperty('--py', ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (!m.dragging) return;
    m.dragging = false;
    if (e.type === 'pointerup' && m.travelled < 6) {
      m.velocity = 0;
      if (m.pressed >= 0) showCard(m.pressed);
      return;
    }
    // A flick carries on, then settles on the nearest certificate.
    if (e.timeStamp - m.lastTime > 80) m.velocity = 0;
    turnTo(Math.round((m.angle + m.velocity * 14) / STEP) * STEP);
  };

  return (
    <div
      className="cr"
      onKeyDown={(e) => {
        const steps = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!steps || opened) return;
        e.preventDefault();
        turnBy(steps);
      }}
    >
      <div
        ref={stageRef}
        className="cr-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={(e) => {
          e.currentTarget.style.setProperty('--px', '0');
          e.currentTarget.style.setProperty('--py', '0');
        }}
      >
        <div className="cr-floor" aria-hidden="true" />
        <div ref={ringRef} className="cr-ring">
          {CERTIFICATES.map((cert, i) => (
            <button
              key={cert.id}
              ref={(el) => {
                cardsRef.current[i] = el;
              }}
              type="button"
              data-index={i}
              className={`cr-card ${i === front ? 'is-front' : ''}`}
              tabIndex={i === front ? 0 : -1}
              aria-hidden={i !== front}
              aria-label={`View the ${cert.title} certificate`}
              // Mouse and touch are handled by the stage; this is for keyboards and screen readers.
              onClick={(e) => {
                if (e.detail === 0) showCard(i);
              }}
            >
              <span className="cr-tilt">
                <span className="cr-face">
                  <img src={cert.image} alt="" draggable={false} />
                  <span className="cr-foil" />
                  <span className="cr-shade" />
                </span>
                <span className="cr-back">
                  <Award />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="cr-bar">
        <button type="button" onClick={() => turnBy(-1)} aria-label="Previous certificate">
          <ArrowLeft size={19} />
        </button>
        <p className="cr-title" aria-live="polite">
          <span key={front}>{CERTIFICATES[front].title}</span>
        </p>
        <button type="button" onClick={() => turnBy(1)} aria-label="Next certificate">
          <ArrowRight size={19} />
        </button>
      </div>

      {opened && <CertificateViewer {...opened} onClosed={() => setOpened(null)} />}
    </div>
  );
};
