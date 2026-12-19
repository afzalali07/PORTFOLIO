import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Cpu, GitBranch, RefreshCw, Terminal } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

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

    const easeOutBack = (t: number) => {
      const c1 = 1.45;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    const drawIsoCube = (
      cx: number,
      cy: number,
      size: number,
      heightPx: number,
      topCol: string,
      leftCol: string,
      rightCol: string
    ) => {
      const dx = size * 0.88;
      const dy = size * 0.44;
      const topY = cy - heightPx;

      // Top face
      ctx.beginPath();
      ctx.moveTo(cx, topY - dy);
      ctx.lineTo(cx + dx, topY);
      ctx.lineTo(cx, topY + dy);
      ctx.lineTo(cx - dx, topY);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();

      // Left face
      ctx.beginPath();
      ctx.moveTo(cx - dx, topY);
      ctx.lineTo(cx, topY + dy);
      ctx.lineTo(cx, cy + dy);
      ctx.lineTo(cx - dx, cy);
      ctx.closePath();
      ctx.fillStyle = leftCol;
      ctx.fill();

      // Right face
      ctx.beginPath();
      ctx.moveTo(cx + dx, topY);
      ctx.lineTo(cx, topY + dy);
      ctx.lineTo(cx, cy + dy);
      ctx.lineTo(cx + dx, cy);
      ctx.closePath();
      ctx.fillStyle = rightCol;
      ctx.fill();
    };

    const renderFrame = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const t = reducedMotion ? 0 : now * 0.001;
      const revealStart = revealStartRef.current ?? now;
      const elapsedReveal = reducedMotion ? 10 : Math.max(0, (now - revealStart) * 0.001);

      const positions: {
        layer: 'GitHub' | 'LeetCode';
        week: number;
        day: number;
        x: number;
        y: number;
      }[] = [];

      const drawLayer = (
        data: DayEntry[],
        originX: number,
        originY: number,
        palette: 'github' | 'leetcode',
        floatPhase: number
      ) => {
        const layerName: 'GitHub' | 'LeetCode' =
          palette === 'github' ? 'GitHub' : 'LeetCode';
        const cols = Math.ceil(data.length / 7);
        const rows = 7;
        const stepX = 7.4;
        const stepY = 3.9;
        const cubeSize = 4.2;
        const layerFloatY = reducedMotion ? 0 : Math.sin(t * 1.15 + floatPhase) * 3.2;

        for (let w = 0; w < cols; w++) {
          for (let d = 0; d < rows; d++) {
            const entry = data[w * 7 + d];
            if (!entry) continue;
            const val = entry.count || 0;
            const isoX = originX + (w - d) * stepX;
            const isoY = originY + (w + d) * stepY + layerFloatY;

            positions.push({ layer: layerName, week: w, day: d, x: isoX, y: isoY });

            const isSelected =
              selectedRef.current.layer === layerName &&
              selectedRef.current.week === w &&
              selectedRef.current.day === d;

            // Staggered diagonal wave entrance
            const delay = w * 0.016 + d * 0.025 + (palette === 'leetcode' ? 0.25 : 0);
            const rawProgress = inView ? Math.min(1, Math.max(0, (elapsedReveal - delay) / 0.55)) : 0;
            const spring = inView ? Math.max(0, easeOutBack(rawProgress)) : 0;

            const baseH = val === 0 ? 2 : Math.min(34, 5 + val * 4.2);

            // Living ambient wave on active cubes
            const ambientWave =
              !reducedMotion && val > 0
                ? Math.sin(t * 2.3 - w * 0.24 - d * 0.45 + floatPhase) * 1.8
                : 0;

            // Magnetic pointer hover ripple
            let hoverBoost = 0;
            if (pointerRef.current.active && !reducedMotion) {
              const dist = Math.hypot(
                isoX - pointerRef.current.x,
                isoY - baseH * 0.5 - pointerRef.current.y
              );
              if (dist < 48) {
                hoverBoost = ((48 - dist) / 48) * 10;
              }
            }

            const h = Math.max(
              1.6,
              (2 + (baseH - 2) * spring) + ambientWave + hoverBoost
            );

            if (isSelected) {
              const pulse = reducedMotion ? 0 : Math.sin(t * 4.2) * 2.6;
              // Soft pulsing amber selection ring underneath selected cell
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(isoX, isoY + 1, 9 + pulse * 0.5, 4.5 + pulse * 0.25, 0, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(217, 119, 6, 0.72)';
              ctx.lineWidth = 1.8;
              ctx.stroke();
              ctx.restore();

              drawIsoCube(
                isoX,
                isoY - (reducedMotion ? 0 : 2 + pulse * 0.5),
                cubeSize + 0.9,
                h + 7,
                '#1e3a73',
                '#0b1936',
                '#142b55'
              );
            } else if (val === 0) {
              drawIsoCube(isoX, isoY, cubeSize, h, '#eae2d3', '#d7cdbb', '#e1d8c8');
            } else if (palette === 'github') {
              const shades = [
                ['#bbf7d0', '#86efac', '#4ade80'],
                ['#4ade80', '#22c55e', '#16a34a'],
                ['#16a34a', '#15803d', '#166534'],
              ];
              const tier = val <= 2 ? shades[0] : val <= 5 ? shades[1] : shades[2];
              drawIsoCube(isoX, isoY, cubeSize, h, tier[0], tier[1], tier[2]);
            } else {
              const shades = [
                ['#fde68a', '#fcd34d', '#fbbf24'],
                ['#fbbf24', '#f59e0b', '#d97706'],
                ['#f59e0b', '#d97706', '#b45309'],
              ];
              const tier = val <= 2 ? shades[0] : val <= 5 ? shades[1] : shades[2];
              drawIsoCube(isoX, isoY, cubeSize, h, tier[0], tier[1], tier[2]);
            }
          }
        }
      };

      drawLayer(githubDays, 275, 118, 'github', 0);
      drawLayer(leetcodeDays, 275, 385, 'leetcode', 1.8);
      cellScreenPositionsRef.current = positions;

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [githubDays, leetcodeDays, inView]);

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
                : 'Live Coding Activity · Synced via Serverless API'}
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
            <span className="tag-hint">
              {githubData?.dateRangeLabel ?? 'Click canvas & use arrow keys to inspect cells'}
            </span>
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
              <GitBranch size={18} />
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
              <Code2 size={18} />
              <ArrowUpRight size={16} />
            </div>
            <h3>LeetCode</h3>
            <p className="platform-stat">
              {leetcodeData ? `${leetcodeData.totalSolved} Solved` : '494+ Solved'}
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
              <Terminal size={18} />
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
              <Cpu size={18} />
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
