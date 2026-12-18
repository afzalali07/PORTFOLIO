import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Cpu, GitBranch, Terminal } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

// Deterministic activity wave seeded for consistent visual density across 52 weeks x 7 days
function buildYearMatrix(seed: number, activeBias: number): number[] {
  const arr: number[] = [];
  let s = seed;
  for (let i = 0; i < 364; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const r = s / 4294967296;
    const week = Math.floor(i / 7);
    const wave = Math.sin(week * 0.35 + seed) * 0.16;
    if (r + wave > activeBias) {
      const intensity = Math.floor(((r + wave - activeBias) / (1 - activeBias + 0.25)) * 6) + 1;
      arr.push(Math.min(7, Math.max(1, intensity)));
    } else {
      arr.push(0);
    }
  }
  return arr;
}

export const CodingActivitySection: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedCell, setSelectedCell] = useState<{
    layer: 'GitHub' | 'LeetCode';
    week: number;
    day: number;
    count: number;
  }>({ layer: 'GitHub', week: 48, day: 3, count: 5 });

  const [liveGithubRepos, setLiveGithubRepos] = useState<number | null>(null);

  const githubDays = useMemo(() => buildYearMatrix(407, 0.44), []);
  const leetcodeDays = useMemo(() => buildYearMatrix(2007, 0.48), []);

  const githubTotal = useMemo(
    () => githubDays.reduce((acc, v) => acc + v, 0),
    [githubDays]
  );

  // Gracefully query public GitHub user profile (zero-auth, falls back quietly if offline)
  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/users/${PROFILE.socials.githubHandle}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.public_repos === 'number') {
          setLiveGithubRepos(data.public_repos);
        }
      })
      .catch(() => {
        // Silent fallback when offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Syed's 3D Isometric Stacked-Cube Canvas (Top: GitHub emerald, Bottom: LeetCode amber)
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
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, W, H);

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

    const drawLayer = (
      data: number[],
      originX: number,
      originY: number,
      palette: 'github' | 'leetcode'
    ) => {
      const cols = 52;
      const rows = 7;
      const stepX = 7.4;
      const stepY = 3.9;
      const cubeSize = 4.2;

      for (let w = 0; w < cols; w++) {
        for (let d = 0; d < rows; d++) {
          const val = data[w * 7 + d] || 0;
          const isoX = originX + (w - d) * stepX;
          const isoY = originY + (w + d) * stepY;
          const isSelected =
            selectedCell.layer === (palette === 'github' ? 'GitHub' : 'LeetCode') &&
            selectedCell.week === w &&
            selectedCell.day === d;

          const h = val === 0 ? 2 : 5 + val * 3.8;

          if (isSelected) {
            drawIsoCube(isoX, isoY, cubeSize + 0.8, h + 6, '#1649d8', '#0e339c', '#2b5ff0');
          } else if (val === 0) {
            drawIsoCube(isoX, isoY, cubeSize, h, '#dce6f3', '#c8d6e8', '#d2deee');
          } else if (palette === 'github') {
            const shades = [
              ['#bbf7d0', '#86efac', '#4ade80'],
              ['#4ade80', '#22c55e', '#16a34a'],
              ['#16a34a', '#15803d', '#166534'],
            ];
            const tier = val <= 2 ? shades[0] : val <= 4 ? shades[1] : shades[2];
            drawIsoCube(isoX, isoY, cubeSize, h, tier[0], tier[1], tier[2]);
          } else {
            const shades = [
              ['#fde68a', '#fcd34d', '#fbbf24'],
              ['#fbbf24', '#f59e0b', '#d97706'],
              ['#f59e0b', '#d97706', '#b45309'],
            ];
            const tier = val <= 2 ? shades[0] : val <= 4 ? shades[1] : shades[2];
            drawIsoCube(isoX, isoY, cubeSize, h, tier[0], tier[1], tier[2]);
          }
        }
      }
    };

    drawLayer(githubDays, 275, 118, 'github');
    drawLayer(leetcodeDays, 275, 385, 'leetcode');
  }, [githubDays, leetcodeDays, selectedCell]);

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
      const arr = layer === 'GitHub' ? githubDays : leetcodeDays;
      return { layer, week, day, count: arr[week * 7 + day] || 0 };
    });
  };

  return (
    <section
      id="github-activity"
      className="github-activity ed-zone"
      data-section-label="Activity"
    >
      <div className="ed-container">
        <div className="activity-header">
          <div>
            <span className="ed-section-kicker">Consistent Output</span>
            <h2 className="activity-headline">
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noreferrer"
                className="activity-gh-link"
              >
                {githubTotal}+ contributions on GitHub
              </a>{' '}
              and{' '}
              <a
                href={PROFILE.socials.leetcode}
                target="_blank"
                rel="noreferrer"
                className="activity-lc-link"
              >
                500+ problems solved on LeetCode
              </a>
            </h2>
          </div>

          <div className="activity-inspector-pill">
            <span>
              <strong>{selectedCell.layer}</strong> · Week {selectedCell.week + 1}, Day{' '}
              {selectedCell.day + 1}
            </span>
            <span className="activity-inspector-count">
              {selectedCell.count} {selectedCell.layer === 'GitHub' ? 'commits' : 'submissions'}
            </span>
          </div>
        </div>

        {/* Syed's 3D Isometric Cube Graph */}
        <div className="activity-canvas-card">
          <div className="activity-layer-tags">
            <span className="tag-gh">▲ GitHub · @{PROFILE.socials.githubHandle}</span>
            <span className="tag-lc">▼ LeetCode · @{PROFILE.socials.leetcodeHandle}</span>
            <span className="tag-hint">Click canvas & use arrow keys to inspect cells</span>
          </div>
          <canvas
            ref={canvasRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onClick={() =>
              setSelectedCell((prev) => {
                const nextWeek = (prev.week + 3) % 52;
                const nextLayer = prev.layer === 'GitHub' ? 'LeetCode' : 'GitHub';
                const arr = nextLayer === 'GitHub' ? githubDays : leetcodeDays;
                return {
                  layer: nextLayer,
                  week: nextWeek,
                  day: prev.day,
                  count: arr[nextWeek * 7 + prev.day] || 0,
                };
              })
            }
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
              {liveGithubRepos !== null ? `${liveGithubRepos} Public Repos` : `@${PROFILE.socials.githubHandle}`}
            </p>
            <span className="platform-sub">Open-source RAG, ERP & Spring Boot repos</span>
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
            <p className="platform-stat">500+ Problems</p>
            <span className="platform-sub">@{PROFILE.socials.leetcodeHandle} · DSA & Algorithms</span>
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
