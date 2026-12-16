import { useEffect, useMemo, useRef, useState } from 'react';
import type { SiteData } from '../App';
import { loadMajorDemand, quarterLabel, useAsync } from '../data/api';

type CosmicHeroProps = {
  site: SiteData;
  onNavigate: (hash: string) => void;
};

type Star = { x: number; y: number; r: number; vx: number; vy: number; a: number; phase: number };

const LINE_COLOURS = ['#34E8A4', '#7CC6FE', '#FF6B4A', '#34E8A4', '#7CC6FE', '#FF6B4A', '#34E8A4', '#7CC6FE'];

// Background decoration: the 8 ANZSCO major groups' annual % change (yoy_pct), drawn
// on one shared % scale. Year-on-year change is comparable across series; the index
// levels are not (CLAUDE.md hard constraint 1), so levels are never drawn here.
function useHeroLines() {
  const major = useAsync(loadMajorDemand, []);
  return useMemo(() => {
    if (major.status !== 'ok') return [];
    const groups = Object.values(major.data.groups);
    const all = groups.flatMap((g) => g.series.map((p) => p.yoy_pct).filter((v): v is number => v !== null));
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const n = groups[0]?.series.length ?? 0;
    const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * 1600);
    const y = (v: number) => 435 - ((v - lo) / Math.max(1, hi - lo)) * 380;
    return groups.map((g) => {
      // break the path at nulls; never draw through a missing quarter
      let d = '';
      let pen = false;
      g.series.forEach((p, i) => {
        if (p.yoy_pct === null) {
          pen = false;
          return;
        }
        d += `${pen ? 'L' : 'M'}${x(i).toFixed(0)},${y(p.yoy_pct).toFixed(0)} `;
        pen = true;
      });
      return d;
    });
  }, [major]);
}

export function CosmicHero({ site, onNavigate }: CosmicHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const lines = useHeroLines();
  const { listing, meta } = site;
  const asOf = meta.data_as_of.fact_vacancy_index_quarterly?.quarter;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let stars: Star[] = [];
    let w = 0;
    let h = 0;
    let rafId = 0;
    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect() ?? { width: 1200, height: 560 };
      w = canvas.width = Math.max(320, rect.width || 1200);
      h = canvas.height = Math.max(480, rect.height || 560);
      stars = Array.from({ length: 95 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.3,
        vx: (Math.random() - 0.5) * 0.14 + 0.08,
        vy: (Math.random() - 0.5) * 0.08 - 0.03,
        a: Math.random() * 0.45 + 0.16,
        phase: Math.random() * Math.PI * 2,
      }));
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduceMotion) {
          s.x = (s.x + s.vx + w) % w;
          s.y = (s.y + s.vy + h) % h;
        }
        const twinkle = reduceMotion ? s.a : s.a + Math.sin(t * 0.0012 + s.phase) * 0.16;
        ctx.fillStyle = `rgba(226, 240, 245, ${Math.max(0.08, twinkle)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) rafId = requestAnimationFrame(draw);
    };
    window.addEventListener('resize', resize);
    resize();
    rafId = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchMatches = useMemo(() => searchListing(listing, query).slice(0, 8), [listing, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchMatches.length > 0) onNavigate(`#/occupation/${searchMatches[0].code}`);
    else onNavigate('#/browse');
  };

  return (
    <section className="hero bleed" aria-labelledby="hero-heading">
      <canvas ref={canvasRef} aria-hidden="true" />
      <svg key={replayKey} className="field" viewBox="0 0 1600 460" preserveAspectRatio="none" aria-hidden="true">
        {lines.map((d, i) => (
          <path
            key={i}
            className={i < 3 ? 's1' : 's2'}
            style={{ animationDelay: `${0.15 + i * 0.2}s` }}
            d={d}
            fill="none"
            stroke={LINE_COLOURS[i]}
            strokeOpacity={i < 3 ? 0.6 : 0.22}
            strokeWidth={i < 3 ? 2 : 1.25}
            strokeLinejoin="round"
          />
        ))}
      </svg>

      <div className="hero-content">
        <div className="page">
          <span className="hero-kicker">NZ Job Market Intelligence · MBIE data to {quarterLabel(asOf)}</span>
          <h1 id="hero-heading" className="hero-title">
            {meta.counts.published} careers in Aotearoa, one at a time.
          </h1>
          <p className="hero-sub">
            What the work is. What it pays. How to get in. Whether hiring is rising or falling.
            Plain-English profiles built on NZ government data.
          </p>

          <form className="hero-search-form" onSubmit={handleSubmit} role="search">
            <div className="search-wrap">
              <label htmlFor="hero-q" className="sr-only">
                Search careers
              </label>
              <input
                ref={inputRef}
                id="hero-q"
                type="search"
                className="hero-input"
                autoComplete="off"
                placeholder="Search a career — try 'nurse', 'electrician' or 'kaiwhakahaere'"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 160)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setFocused(true);
                }}
              />
              <span className="slash-kbd" aria-hidden="true">
                /
              </span>
              {focused && query.trim() !== '' && (
                <div className="s-drop" role="listbox" aria-label="Matching careers">
                  {searchMatches.length === 0 ? (
                    <div className="s-item" style={{ color: '#cbd5e1', cursor: 'default' }}>
                      No match. Try another word, or browse all.
                    </div>
                  ) : (
                    searchMatches.map((occ) => (
                      <button
                        key={occ.code}
                        type="button"
                        role="option"
                        className="s-item"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setFocused(false);
                          onNavigate(`#/occupation/${occ.code}`);
                        }}
                      >
                        <span>
                          <strong>{occ.title_en}</strong>{' '}
                          {occ.title_mi && (
                            <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>{occ.title_mi}</span>
                          )}
                        </span>
                        <span className="mono" style={{ color: 'var(--fern-bright)', fontSize: '12.5px' }}>
                          Open →
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <button type="submit" className="hero-btn">
              Look up
            </button>
          </form>

          <p style={{ margin: '18px 0 0', fontSize: '14px', color: '#cbd5e1' }}>
            Or{' '}
            <button
              type="button"
              onClick={() => onNavigate('#/browse')}
              style={{
                background: 'none',
                border: 0,
                borderBottom: '1px solid var(--fern-bright)',
                color: 'var(--fern-bright)',
                padding: 0,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              browse all {meta.counts.published}
            </button>
          </p>
        </div>
      </div>

      <button type="button" className="replay-btn" onClick={() => setReplayKey((k) => k + 1)}>
        Replay lines ↻
      </button>
    </section>
  );
}

// Title matches first, then te reo Māori title, then alternative titles.
export function searchListing<T extends { title_en: string; title_mi: string | null; alt_titles: string[]; code: string }>(
  listing: T[],
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return listing;
  const scored: [number, T][] = [];
  for (const o of listing) {
    const t = o.title_en.toLowerCase();
    let s = -1;
    if (t.startsWith(q)) s = 0;
    else if (t.includes(q)) s = 1;
    else if ((o.title_mi ?? '').toLowerCase().includes(q)) s = 2;
    else if (o.alt_titles.some((a) => a.toLowerCase().includes(q))) s = 3;
    else if (o.code.toLowerCase() === q) s = 4;
    if (s >= 0) scored.push([s, o]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1].title_en.localeCompare(b[1].title_en)).map((x) => x[1]);
}
