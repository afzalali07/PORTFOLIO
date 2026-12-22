import React, { useEffect, useRef, useState } from 'react';

/**
 * Floating contextual cursor pill + subtle ambient pointer aura (desktop fine-pointer only).
 * Automatically picks up `data-cursor="..."` attributes across cards and buttons.
 */
export const CustomCursorAndSpotlight: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let targetX = -200;
    let targetY = -200;
    let curX = -200;
    let curY = -200;
    let auraX = -200;
    let auraY = -200;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const el = (e.target as HTMLElement | null)?.closest?.('[data-cursor]');
      const label = el?.getAttribute('data-cursor') || null;
      setCursorLabel((prev) => (prev === label ? prev : label));
    };

    const onScrollSyncCursor = () => {
      if (targetX < 0 || targetY < 0) return;
      const under = document.elementFromPoint(targetX, targetY) as HTMLElement | null;
      const label = under?.closest?.('[data-cursor]')?.getAttribute('data-cursor') || null;
      setCursorLabel((prev) => (prev === label ? prev : label));
    };

    const onLeave = () => {
      setVisible(false);
      setCursorLabel(null);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScrollSyncCursor, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const tick = () => {
      curX += (targetX - curX) * 0.24;
      curY += (targetY - curY) * 0.24;
      auraX += (targetX - auraX) * 0.1;
      auraY += (targetY - auraY) * 0.1;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraX}px, ${auraY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScrollSyncCursor);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={auraRef}
        className={`pointer-aura ${visible ? 'is-visible' : ''}`}
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className={`pointer-pill ${visible ? 'is-visible' : ''} ${
          cursorLabel ? 'has-label' : ''
        }`}
        aria-hidden="true"
      >
        {cursorLabel ? <span>{cursorLabel} ↗</span> : <span className="pointer-core" />}
      </div>
    </>
  );
};

/**
 * Global IntersectionObserver scroll-reveal + 3D scroll-unfold progress driver.
 */
export function useScrollMotionEngine(): void {
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const selector = [
      '.ed-statement-head',
      '.ed-reel-frame',
      '.ed-stat-row',
      '.activity-header',
      '.activity-canvas-card',
      '.platform-card',
      '.work-top-bar',
      '.tools-panel',
      '.journey-head-row',
      '.flip-card-col',
      '.journey-exp-card',
      '.edu-item',
      '.certs-header',
      '.feats-header',
      '.feat-pillar-card',
      '.feat-pillar-card',
      '.hari-work-card',
      '.tool-chip',
      '.tool-grid-item',
      '.journey-chips a',
      '.work-filter-pill',
      '.syed-deck-sticky',
      '.syed-deck-stage',
      '.contact-head',
      '.contact-form-card',
      '.stationery-stage',
      '.ed-footer-wordmark',
      '.ed-footer-cols > div',
    ].join(', ');

    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));

    elements.forEach((el, idx) => {
      el.classList.add('scroll-reveal-target');
      el.style.setProperty('--reveal-delay', `${(idx % 4) * 55}ms`);
      if (reduced) {
        el.classList.add('is-revealed');
      }
    });

    if (reduced) return;

    const revealVisibleAndAbove = () => {
      const vh = window.innerHeight || 900;
      for (const el of elements) {
        if (el.classList.contains('is-revealed')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.94) {
          el.classList.add('is-revealed');
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -24px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    // Also drive 3D perspective unfold on Showcase Reel & parallax orbs on scroll
    const reel = document.querySelector<HTMLElement>('.ed-reel-frame');
    const onScroll = () => {
      revealVisibleAndAbove();
      if (reel) {
        const rect = reel.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const raw = (vh - rect.top) / (vh * 0.72);
        const clamped = Math.max(0, Math.min(1, raw));
        reel.style.setProperty('--reel-unfold', clamped.toFixed(3));
      }
    };

    revealVisibleAndAbove();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', revealVisibleAndAbove);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', revealVisibleAndAbove);
    };
  }, []);
}
