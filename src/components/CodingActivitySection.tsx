import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Layers, RefreshCw, RotateCcw, Square } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { BrandLogo } from './BrandLogo';

interface DayEntry {
  date: string;
  count: number;
  level?: number;
}

interface GithubApiData {
  username: string;
  totalContributions: number;
  activeDays: number;
  publicRepos: number | null;
  dateRangeLabel: string;
  days: DayEntry[];
  source: string;
}

interface LeetCodeApiData {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalSubmissions: number;
  activeDays: number;
  streak: number;
  dateRangeLabel: string;
  days: DayEntry[];
  source: string;
}

const EMPTY_DAYS: DayEntry[] = Array.from({ length: 364 }, () => ({
  date: '',
  count: 0,
}));

export const CodingActivitySection: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [githubData, setGithubData] = useState<GithubApiData | null>(null);
  const [leetcodeData, setLeetcodeData] = useState<LeetCodeApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [inView, setInView] = useState(false);
  const [cameraMode, setCameraMode] = useState<'auto' | 'top' | 'side'>('auto');
  const [displayedViewLabel, setDisplayedViewLabel] = useState<'2D Top View' | 'Morphing 2D → 3D' | '3D Side View'>('2D Top View');

  const cameraModeRef = useRef(cameraMode);
  cameraModeRef.current = cameraMode;
  const tiltRef = useRef(0);
  const labelRef = useRef<'2D Top View' | 'Morphing 2D → 3D' | '3D Side View'>('2D Top View');

  const [selectedCell, setSelectedCell] = useState<{
    layer: 'GitHub' | 'LeetCode';
    week: number;
    day: number;
  }>({ layer: 'GitHub', week: 51, day: 6 });

  const selectedRef = useRef(selectedCell);
  selectedRef.current = selectedCell;

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  const cellScreenPositionsRef = useRef<
    { layer: 'GitHub' | 'LeetCode'; week: number; day: number; x: number; y: number }[]
  >([]);

  const revealStartRef = useRef<number | null>(null);

  const loadActivity = async () => {
    setLoading(true);
    setApiError(false);
    try {
      const [ghRes, lcRes] = await Promise.all([
        fetch(`/api/github-activity?username=${encodeURIComponent(PROFILE.socials.githubHandle)}`),
        fetch(`/api/leetcode-activity?username=${encodeURIComponent(PROFILE.socials.leetcodeHandle)}`),
      ]);

      if (ghRes.ok) {
        const ghJson = (await ghRes.json()) as GithubApiData;
        setGithubData(ghJson);
        // Select most recent active GitHub cell by default
        const lastActiveIdx = [...ghJson.days]
          .reverse()
          .findIndex((d) => d.count > 0);
        if (lastActiveIdx >= 0) {
          const idx = ghJson.days.length - 1 - lastActiveIdx;
          setSelectedCell({
            layer: 'GitHub',
            week: Math.floor(idx / 7),
            day: idx % 7,
          });
        }
      } else {
        setApiError(true);
      }

      if (lcRes.ok) {
        const lcJson = (await lcRes.json()) as LeetCodeApiData;
        setLeetcodeData(lcJson);
      } else {
        setApiError(true);
      }
    } catch {
      setApiError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, []);

  // Trigger staggered rise-up animation when section enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (revealStartRef.current === null) {
            revealStartRef.current = performance.now();
          }
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Restart rise-up cascade cleanly when live API data arrives
  useEffect(() => {
    if (inView && (githubData || leetcodeData)) {
      revealStartRef.current = performance.now();
    }
  }, [inView, githubData, leetcodeData]);

  const githubDays = githubData?.days?.length ? githubData.days : EMPTY_DAYS;
  const leetcodeDays = leetcodeData?.days?.length ? leetcodeData.days : EMPTY_DAYS;

  const activeLayerDays = selectedCell.layer === 'GitHub' ? githubDays : leetcodeDays;
  const selectedIndex = Math.min(
    activeLayerDays.length - 1,
    Math.max(0, selectedCell.week * 7 + selectedCell.day)
  );
  const inspectedEntry = activeLayerDays[selectedIndex] ?? { date: '', count: 0 };

  // Syed's 3D Isometric Stacked-Cube Canvas with 60fps stagger wave, hover ripple & beacon pulse
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 860;
    const H = 640;
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const drawMorphedCube = (
      cx: number,
      cy: number,
      tilt: number,
      sqHalf: number,
      isoSize: number,
      heightPx: number,
      topCol: string,
      leftCol: string,
      rightCol: string,
      isSelected2D?: boolean
    ) => {
      const dx = isoSize * 0.88;
      const dy = isoSize * 0.44;
      const extrude = heightPx * tilt;

      // Top face 4 corners smoothly morph from flat 2D square (tilt=0) to 3D iso diamond (tilt=1)
      const c0x = lerp(cx - sqHalf, cx, tilt);
      const c0y = lerp(cy - sqHalf, cy - dy, tilt) - extrude;

      const c1x = lerp(cx + sqHalf, cx + dx, tilt);
      const c1y = lerp(cy - sqHalf, cy, tilt) - extrude;

      const c2x = lerp(cx + sqHalf, cx, tilt);
      const c2y = lerp(cy + sqHalf, cy + dy, tilt) - extrude;

      const c3x = lerp(cx - sqHalf, cx - dx, tilt);
      const c3y = lerp(cy + sqHalf, cy, tilt) - extrude;

      if (tilt > 0.03) {
        const b1x = lerp(cx + sqHalf, cx + dx, tilt);
        const b1y = lerp(cy - sqHalf, cy, tilt);
        const b2x = lerp(cx + sqHalf, cx, tilt);
        const b2y = lerp(cy + sqHalf, cy + dy, tilt);
        const b3x = lerp(cx - sqHalf, cx - dx, tilt);
        const b3y = lerp(cy + sqHalf, cy, tilt);

        // Front-left face
        ctx.beginPath();
        ctx.moveTo(c3x, c3y);
        ctx.lineTo(c2x, c2y);
        ctx.lineTo(b2x, b2y);
        ctx.lineTo(b3x, b3y);
        ctx.closePath();
        ctx.fillStyle = leftCol;
        ctx.fill();

        // Front-right face
        ctx.beginPath();
        ctx.moveTo(c1x, c1y);
        ctx.lineTo(c2x, c2y);
        ctx.lineTo(b2x, b2y);
        ctx.lineTo(b1x, b1y);
        ctx.closePath();
        ctx.fillStyle = rightCol;
        ctx.fill();
      }

      // Top face (with subtle rounded feel in flat 2D)
      ctx.beginPath();
      ctx.moveTo(c0x, c0y);
      ctx.lineTo(c1x, c1y);
      ctx.lineTo(c2x, c2y);
      ctx.lineTo(c3x, c3y);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();

      if (isSelected2D && tilt < 0.35) {
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    const renderFrame = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const t = reducedMotion ? 0 : now * 0.001;
      const revealStart = revealStartRef.current ?? now;
      const elapsed = reducedMotion ? 10 : Math.max(0, (now - revealStart) * 0.001);

      // Compute camera tilt (0 = 2D Top View, 1 = 3D Side View)
      let targetTilt = 1;
      if (reducedMotion) {
        targetTilt = cameraModeRef.current === 'top' ? 0 : 1;
        tiltRef.current = targetTilt;
      } else if (cameraModeRef.current === 'top') {
        targetTilt = 0;
        tiltRef.current = lerp(tiltRef.current, targetTilt, 0.085);
      } else if (cameraModeRef.current === 'side') {
        targetTilt = 1;
        tiltRef.current = lerp(tiltRef.current, targetTilt, 0.085);
      } else {
        // 'auto': Hold 2D Top View for 1.3s so viewer recognizes classic GitHub/LeetCode grid, then morph to 3D Side View
        if (!inView) {
          tiltRef.current = 0;
        } else if (elapsed < 1.3) {
          tiltRef.current = 0;
        } else {
          const morphProgress = Math.min(1, (elapsed - 1.3) / 1.55);
          tiltRef.current = easeInOutCubic(morphProgress);
        }
      }

      const tilt = Math.max(0, Math.min(1, tiltRef.current));
      const nextLabel: '2D Top View' | 'Morphing 2D → 3D' | '3D Side View' =
        tilt < 0.04 ? '2D Top View' : tilt > 0.96 ? '3D Side View' : 'Morphing 2D → 3D';
      if (labelRef.current !== nextLabel) {
        labelRef.current = nextLabel;
        setDisplayedViewLabel(nextLabel);
      }

      // Draw subtle grid header captions that fade smoothly during 2D Top View
      if (tilt < 0.85) {
        const alpha2D = Math.max(0, 1 - tilt * 1.45);
        ctx.save();
        ctx.globalAlpha = alpha2D;
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.fillStyle = '#15803d';
        ctx.fillText(
          `GitHub · ${githubData ? `${githubData.totalContributions} contributions in the last year` : '52-week heatmap'}`,
          82,
          74
        );
        ctx.fillStyle = '#b45309';
        ctx.fillText(
          `LeetCode · ${leetcodeData ? `${leetcodeData.totalSolved} problems solved · ${leetcodeData.totalSubmissions} submissions` : '52-week heatmap'}`,
          82,
          324
        );
        ctx.restore();
      }

      const positions: {
        layer: 'GitHub' | 'LeetCode';
        week: number;
        day: number;
        x: number;
        y: number;
      }[] = [];

      const drawLayer = (
        data: DayEntry[],
        topOriginY: number,
        isoOriginX: number,
        isoOriginY: number,
        palette: 'github' | 'leetcode',
        floatPhase: number
      ) => {
        const layerName: 'GitHub' | 'LeetCode' =
          palette === 'github' ? 'GitHub' : 'LeetCode';
        const cols = Math.ceil(data.length / 7);
        const rows = 7;

        const topOriginX = 87;
        // Fit however many weeks the API returns inside the canvas width.
        const topStep = Math.min(15.2, (W - topOriginX - 14) / cols);
        const sqHalf = topStep * 0.395;

        const stepX = 8.25;
        const stepY = 4.35;
        const cubeSize = 4.8;
        const layerFloatY =
          reducedMotion || tilt < 0.2 ? 0 : Math.sin(t * 1.15 + floatPhase) * 3.2 * tilt;

        for (let w = 0; w < cols; w++) {
          for (let d = 0; d < rows; d++) {
            const entry = data[w * 7 + d];
            if (!entry) continue;
            const val = entry.count || 0;

            const topX = topOriginX + w * topStep;
            const topY = topOriginY + d * topStep;
            const isoX = isoOriginX + (w - d) * stepX;
            const isoY = isoOriginY + (w + d) * stepY + layerFloatY;

            const cx = lerp(topX, isoX, tilt);
            const cy = lerp(topY, isoY, tilt);

            positions.push({ layer: layerName, week: w, day: d, x: cx, y: cy });

            const isSelected =
              selectedRef.current.layer === layerName &&
              selectedRef.current.week === w &&
              selectedRef.current.day === d;

            const baseH = val === 0 ? 2 : Math.min(34, 5 + val * 4.2);

            const ambientWave =
              !reducedMotion && val > 0 && tilt > 0.25
                ? Math.sin(t * 2.3 - w * 0.24 - d * 0.45 + floatPhase) * 1.8 * tilt
                : 0;

            let hoverBoost = 0;
            if (pointerRef.current.active && !reducedMotion) {
              const dist = Math.hypot(
                cx - pointerRef.current.x,
                cy - baseH * 0.4 * tilt - pointerRef.current.y
              );
              if (dist < 48) {
                hoverBoost = ((48 - dist) / 48) * 10;
              }
            }

            const h = Math.max(1.8, baseH + ambientWave + hoverBoost);

            if (isSelected) {
              const pulse = reducedMotion ? 0 : Math.sin(t * 4.2) * 2.6;
              if (tilt > 0.35) {
                ctx.save();
                ctx.beginPath();
                ctx.ellipse(
                  cx,
                  cy + 1,
                  (9 + pulse * 0.5) * tilt,
                  (4.5 + pulse * 0.25) * tilt,
                  0,
                  0,
                  Math.PI * 2
                );
                ctx.strokeStyle = 'rgba(217, 119, 6, 0.72)';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.restore();
              }

              drawMorphedCube(
                cx,
                cy - (reducedMotion ? 0 : (2 + pulse * 0.5) * tilt),
                tilt,
                sqHalf + 0.8,
                cubeSize + 0.9,
                h + 7,
                '#1e3a73',
                '#0b1936',
                '#142b55',
                true
              );
            } else if (val === 0) {
              drawMorphedCube(
                cx,
                cy,
                tilt,
                sqHalf,
                cubeSize,
                h,
                '#eae2d3',
                '#d7cdbb',
                '#e1d8c8'
              );
            } else if (palette === 'github') {
              const shades = [
                ['#bbf7d0', '#86efac', '#4ade80'],
                ['#4ade80', '#22c55e', '#16a34a'],
                ['#16a34a', '#15803d', '#166534'],
              ];
              const tier = val <= 2 ? shades[0] : val <= 5 ? shades[1] : shades[2];
              drawMorphedCube(cx, cy, tilt, sqHalf, cubeSize, h, tier[0], tier[1], tier[2]);
            } else {
              const shades = [
                ['#fde68a', '#fcd34d', '#fbbf24'],
                ['#fbbf24', '#f59e0b', '#d97706'],
                ['#f59e0b', '#d97706', '#b45309'],
              ];
              const tier = val <= 2 ? shades[0] : val <= 5 ? shades[1] : shades[2];
              drawMorphedCube(cx, cy, tilt, sqHalf, cubeSize, h, tier[0], tier[1], tier[2]);
            }
          }
        }
      };

      drawLayer(githubDays, 102, 300, 112, 'github', 0);
      drawLayer(leetcodeDays, 354, 300, 365, 'leetcode', 1.8);
      cellScreenPositionsRef.current = positions;

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [githubDays, leetcodeDays, inView, githubData, leetcodeData]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    setSelectedCell((prev) => {
      let week = prev.week;
      let day = prev.day;
      let layer = prev.layer;
      if (e.key === 'ArrowRight') week = (week + 1) % 52;
      if (e.key === 'ArrowLeft') week = (week + 51) % 52;
      if (e.key === 'ArrowDown') {
        if (day < 6) day += 1;
        else {
          day = 0;
          layer = layer === 'GitHub' ? 'LeetCode' : 'GitHub';
        }
      }
      if (e.key === 'ArrowUp') {
        if (day > 0) day -= 1;
        else {
          day = 6;
          layer = layer === 'GitHub' ? 'LeetCode' : 'GitHub';
        }
      }
      return { layer, week, day };
    });
  };

  const findNearestCell = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 860;
    const y = ((clientY - rect.top) / rect.height) * 640;

    let best: { layer: 'GitHub' | 'LeetCode'; week: number; day: number } | null = null;
    let bestDist = 26;
    for (const cell of cellScreenPositionsRef.current) {
      const dist = Math.hypot(cell.x - x, cell.y - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = { layer: cell.layer, week: cell.week, day: cell.day };
      }
    }
    return { x, y, best };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const res = findNearestCell(e.clientX, e.clientY);
    if (!res) return;
    pointerRef.current = { x: res.x, y: res.y, active: true };
    if (res.best) {
      setSelectedCell((prev) =>
        prev.layer === res.best!.layer &&
        prev.week === res.best!.week &&
        prev.day === res.best!.day
          ? prev
          : res.best!
      );
    }
  };

  const handleCanvasMouseLeave = () => {
    pointerRef.current = { x: -999, y: -999, active: false };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const res = findNearestCell(e.clientX, e.clientY);
    if (res?.best) {
      setSelectedCell(res.best);
      return;
    }
    setSelectedCell((prev) => ({
      layer: prev.layer === 'GitHub' ? 'LeetCode' : 'GitHub',
      week: prev.week,
      day: prev.day,
    }));
  };

  return (
    <section
      id="github-activity"
      ref={sectionRef}
      className="github-activity ed-zone"
      data-section-label="Activity"
    >
      <div className="ed-container">
        <div className="activity-header">
          <div>
            <span className="ed-section-kicker">
              {loading
                ? 'Syncing Live Stats…'
                : apiError && !githubData
                ? 'Coding Activity'
                : 'Live Coding Activity'}
            </span>
            <h2 className="activity-headline">
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noreferrer"
                className="activity-gh-link"
              >
                {githubData
                  ? `${githubData.totalContributions.toLocaleString()} contributions on GitHub`
                  : 'GitHub contributions'}
              </a>{' '}
              and{' '}
              <a
                href={PROFILE.socials.leetcode}
                target="_blank"
                rel="noreferrer"
                className="activity-lc-link"
              >
                {leetcodeData
                  ? `${leetcodeData.totalSolved.toLocaleString()} problems solved on LeetCode`
                  : 'LeetCode activity'}
              </a>
            </h2>
          </div>

          <div className="activity-inspector-pill">
            <span>
              <strong>{selectedCell.layer}</strong> ·{' '}
              {inspectedEntry.date || `Week ${selectedCell.week + 1}, Day ${selectedCell.day + 1}`}
            </span>
            <span className="activity-inspector-count">
              {inspectedEntry.count}{' '}
              {selectedCell.layer === 'GitHub' ? 'contributions' : 'submissions'}
            </span>
            <button
              type="button"
              onClick={loadActivity}
              className="activity-refresh-btn"
              title="Refresh live stats"
              aria-label="Refresh live GitHub and LeetCode stats"
            >
              <RefreshCw size={13} className={loading ? 'spin-icon' : ''} />
            </button>
          </div>
        </div>

        {/* Syed's 3D Isometric Cube Graph */}
        <div className="activity-canvas-card">
          <div className="activity-layer-tags">
            <span className="tag-gh">
              ▲ GitHub · @{PROFILE.socials.githubHandle}
              {githubData ? ` (${githubData.activeDays} active days)` : ''}
            </span>
            <span className="tag-lc">
              ▼ LeetCode · @{PROFILE.socials.leetcodeHandle}
              {leetcodeData
                ? ` (${leetcodeData.totalSubmissions} submissions · ${leetcodeData.activeDays} active days)`
                : ''}
            </span>
            <div className="activity-camera-controls">
              <button
                type="button"
                className={`cam-pill ${displayedViewLabel === '2D Top View' ? 'is-active' : ''}`}
                onClick={() => setCameraMode('top')}
              >
                <Square size={12} /> 2D Top View
              </button>
              <button
                type="button"
                className={`cam-pill ${displayedViewLabel === '3D Side View' ? 'is-active' : ''}`}
                onClick={() => setCameraMode('side')}
              >
                <Layers size={12} /> 3D Side View
              </button>
              <button
                type="button"
                className="cam-pill"
                onClick={() => {
                  tiltRef.current = 0;
                  revealStartRef.current = performance.now();
                  setCameraMode('auto');
                }}
                title="Replay 2D Top-Down to 3D Side morph"
              >
                <RotateCcw size={12} /> Replay 2D→3D
              </button>
            </div>
          </div>
          <canvas
            ref={canvasRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={handleCanvasMouseLeave}
            onClick={handleCanvasClick}
            className="activity-iso-canvas"
            aria-label="Interactive 3D isometric GitHub and LeetCode activity graph"
          />
        </div>

        {/* Hari's Clean Coding Platform Cards */}
        <div className="platform-cards-grid">
          <a
            href={PROFILE.socials.github}
            target="_blank"
            rel="noreferrer"
            className="platform-card"
          >
            <div className="platform-card-top">
              <BrandLogo brand="github" size={22} />
              <ArrowUpRight size={16} />
            </div>
            <h3>GitHub</h3>
            <p className="platform-stat">
              {githubData
                ? `${githubData.totalContributions} Contributions`
                : `@${PROFILE.socials.githubHandle}`}
            </p>
            <span className="platform-sub">
              {githubData?.publicRepos !== null && githubData?.publicRepos !== undefined
                ? `${githubData.publicRepos} Public Repos · ${githubData.activeDays} active days`
                : 'Open-source RAG, ERP & Spring Boot repos'}
            </span>
          </a>

          <a
            href={PROFILE.socials.leetcode}
            target="_blank"
            rel="noreferrer"
            className="platform-card"
          >
            <div className="platform-card-top">
              <BrandLogo brand="leetcode" size={22} />
              <ArrowUpRight size={16} />
            </div>
            <h3>LeetCode</h3>
            <p className="platform-stat">
              {leetcodeData ? `${leetcodeData.totalSolved} Solved` : 'Nearly 500 solved'}
            </p>
            <span className="platform-sub">
              {leetcodeData
                ? `E ${leetcodeData.easySolved} · M ${leetcodeData.mediumSolved} · H ${leetcodeData.hardSolved} · Streak ${leetcodeData.streak}d`
                : `@${PROFILE.socials.leetcodeHandle} · DSA & Algorithms`}
            </span>
          </a>

          <a
            href={PROFILE.socials.gfg}
            target="_blank"
            rel="noreferrer"
            className="platform-card"
          >
            <div className="platform-card-top">
              <BrandLogo brand="geeksforgeeks" size={22} />
              <ArrowUpRight size={16} />
            </div>
            <h3>GeeksforGeeks</h3>
            <p className="platform-stat">@{PROFILE.socials.gfgHandle}</p>
            <span className="platform-sub">Trees, Graphs & Competitive Coding</span>
          </a>

          <a
            href={PROFILE.socials.skillrack}
            target="_blank"
            rel="noreferrer"
            className="platform-card"
          >
            <div className="platform-card-top">
              <BrandLogo brand="skillrack" size={22} />
              <ArrowUpRight size={16} />
            </div>
            <h3>SkillRack</h3>
            <p className="platform-stat">Verified Profile</p>
            <span className="platform-sub">Daily coding streaks & campus tracks</span>
          </a>
        </div>
      </div>
    </section>
  );
};
