import { useEffect, useMemo, useRef, useState } from 'react';
import { DATASET_META, INDEX_POINTS, OCCUPATIONS, isSampleOccupation } from '../data/mockData';

type CosmicHeroProps = {
  onNavigate: (hash: string) => void;
};

type Star = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  phase: number;
};

function buildPolylinePoints(values: number[], minVal: number, maxVal: number): string {
  const w = 1600;
  const hTop = 55;
  const hBottom = 435;
  const span = Math.max(1, maxVal - minVal);
  return values
    .map((val, idx) => {
      const x = values.length <= 1 ? 0 : Math.round((idx / (values.length - 1)) * w);
      const y = Math.round(hBottom - ((val - minVal) / span) * (hBottom - hTop));
      return `${x},${y}`;
    })
    .join(' ');
}

export function CosmicHero({ onNavigate }: CosmicHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [replayKey, setReplayKey] = useState(0);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const { lineHospitality, lineIT, lineConstruction, lineBusiness, turningPoints } = useMemo(() => {
    const getSeries = (ind: string) =>
      INDEX_POINTS.filter((p) => p.dim_type === 'industry' && p.dim_value === ind)
        .sort((a, b) => a.period_start.localeCompare(b.period_start))
        .map((p) => p.index_value);

    const hosp = getSeries('Hospitality');
    const it = getSeries('IT');
    const cons = getSeries('Construction');
    const bus = getSeries('Business services');

    const allVals = [...hosp, ...it, ...cons, ...bus];
    const minV = Math.min(...allVals) - 8;
    const maxV = Math.max(...allVals) + 8;

    const toCoords = (vals: number[]) =>
      vals.map((val, idx) => ({
        x: vals.length <= 1 ? 0 : Math.round((idx / (vals.length - 1)) * 1600),
        y: Math.round(435 - ((val - minV) / Math.max(1, maxV - minV)) * (435 - 55)),
        val,
      }));

    const hospPts = toCoords(hosp);
    const itPts = toCoords(it);
    const consPts = toCoords(cons);

    const hospTrough = hospPts.reduce((a, b) => (b.val < a.val ? b : a), hospPts[0]);
    const consTrough = consPts.reduce((a, b) => (b.val < a.val ? b : a), consPts[0]);
    const itTrough = itPts.reduce((a, b) => (b.val < a.val ? b : a), itPts[0]);

    return {
      lineHospitality: buildPolylinePoints(hosp, minV, maxV),
      lineIT: buildPolylinePoints(it, minV, maxV),
      lineConstruction: buildPolylinePoints(cons, minV, maxV),
      lineBusiness: buildPolylinePoints(bus, minV, maxV),
      turningPoints: [
        { cx: hospTrough?.x ?? 246, cy: hospTrough?.y ?? 415, fill: '#34E8A4', delay: '1.8s' },
        { cx: itTrough?.x ?? 615, cy: itTrough?.y ?? 360, fill: '#7CC6FE', delay: '1.9s' },
        { cx: consTrough?.x ?? 615, cy: consTrough?.y ?? 350, fill: '#FF6B4A', delay: '2.0s' },
      ],
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let stars: Star[] = [];
    let w = 0;
    let h = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: 1200, height: 560 };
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
      if (!reduceMotion) {
        rafId = requestAnimationFrame(draw);
      }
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

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return OCCUPATIONS.filter(
      (o) =>
        o.title_en.toLowerCase().includes(q) ||
        o.title_mi.toLowerCase().includes(q) ||
        o.alt_titles_en.toLowerCase().includes(q) ||
        o.occupation_code.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchMatches.length > 0) {
      onNavigate(`#/occupation/${searchMatches[0].occupation_code}`);
    } else {
      onNavigate('#/occupation/T00048');
    }
  };

  return (
    <section className="hero bleed" aria-labelledby="hero-heading">
      <canvas ref={canvasRef} aria-hidden="true" />

      <svg
        key={replayKey}
        className="field"
        viewBox="0 0 1600 460"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polyline
          className="s1"
          style={{ animationDelay: '0.15s' }}
          points={lineHospitality}
          fill="none"
          stroke="#34E8A4"
          strokeOpacity="0.68"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <polyline
          className="s1"
          style={{ animationDelay: '0.40s' }}
          points={lineIT}
          fill="none"
          stroke="#7CC6FE"
          strokeOpacity="0.55"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <polyline
          className="s1"
          style={{ animationDelay: '0.65s' }}
          points={lineConstruction}
          fill="none"
          stroke="#FF6B4A"
          strokeOpacity="0.68"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <polyline
          className="s2"
          style={{ animationDelay: '1.5s' }}
          points={lineBusiness}
          fill="none"
          stroke="#34E8A4"
          strokeOpacity="0.24"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {turningPoints.map((pt, i) => (
          <circle
            key={i}
            className="nd"
            style={{ animationDelay: pt.delay }}
            cx={pt.cx}
            cy={pt.cy}
            r="3.4"
            fill={pt.fill}
          />
        ))}
      </svg>

      <div className="hero-content">
        <div className="page">
          <span className="hero-kicker">
            Aotearoa Career Guide · {DATASET_META.data_to_label}
          </span>
          <h1 id="hero-heading" className="hero-title">
            {DATASET_META.total_occupations_nz} careers in Aotearoa, one at a time.
          </h1>
          <p className="hero-sub">
            What the work is. What it pays. How to get in. Whether anyone is hiring. Calm,
            plain-English profiles built on NZ government data — nothing invented.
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
                placeholder="Search a career — try 'accommodation' or 'kaiwhakahaere'"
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
                      Try &apos;accommodation&apos;, &apos;carpenter&apos;, or &apos;T00048&apos;
                    </div>
                  ) : (
                    searchMatches.map((occ) => {
                      const sample = isSampleOccupation(occ.occupation_code);
                      return (
                        <button
                          key={occ.occupation_code}
                          type="button"
                          role="option"
                          className="s-item"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setFocused(false);
                            onNavigate(`#/occupation/${occ.occupation_code}`);
                          }}
                        >
                          <span>
                            <strong>{occ.title_en}</strong>{' '}
                            <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>
                              {occ.title_mi}
                            </span>
                          </span>
                          <span
                            className="mono"
                            style={{
                              color: sample ? '#cbd5e1' : 'var(--fern-bright)',
                              fontSize: '12.5px',
                            }}
                          >
                            {sample ? 'Sample · to load' : 'Open →'}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
            <button type="submit" className="hero-btn">
              Look up
            </button>
          </form>

          <p
            style={{
              margin: '18px 0 0',
              fontSize: '14px',
              color: '#cbd5e1',
            }}
          >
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
              browse all {DATASET_META.total_occupations_nz}
            </button>{' '}
            ·{' '}
            <button
              type="button"
              onClick={() => onNavigate('#/match')}
              style={{
                background: 'none',
                border: 0,
                borderBottom: '1px solid #cbd5e1',
                color: '#F8FAFC',
                padding: 0,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              see which careers use what you can already do
            </button>
          </p>
        </div>
      </div>

      <button
        type="button"
        className="replay-btn"
        onClick={() => setReplayKey((k) => k + 1)}
      >
        Replay lines ↻
      </button>
    </section>
  );
}
