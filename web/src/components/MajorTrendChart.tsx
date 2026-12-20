import { formatSignedPct, quarterLabel, type MajorDemand } from '../data/api';
import { fitAxis } from './axis';

export const WINDOW = 16; // last four years of quarters

// flatBand: |change| below it is drawn as flat (our band, meta.comparisons.demand_direction).
type Props = { major: MajorDemand; asOfQuarter: string | undefined; flatBand: number };

// Annual % change (yoy_pct) of the 8 ANZSCO major groups as small multiples: 4 x 2
// cells on one shared y axis, so the cells compare change rates directly. The caption
// says so (CLAUDE.md hard constraint 1: wherever series sit together, say what is compared).
export function MajorTrendChart({ major, asOfQuarter, flatBand }: Props) {
  const codes = Object.keys(major.groups).sort();
  const full = major.groups[codes[0]].series;
  const start = Math.max(0, full.length - WINDOW);
  const quarters = full.slice(start).map((p) => p.quarter);
  const series = codes.map((c) => ({
    code: c,
    name: major.groups[c].name,
    pts: major.groups[c].series.slice(start).map((p) => p.yoy_pct),
  }));

  const vals = series.flatMap((s) => s.pts).filter((v): v is number => v !== null);
  const axis = fitAxis(vals, 4);

  const W = 220;
  const H = 120;
  const padT = 6;
  const padB = 4;
  const plotH = H - padT - padB;
  const x = (i: number) => (quarters.length <= 1 ? W / 2 : (i / (quarters.length - 1)) * (W - 6));
  const y = (v: number) => padT + ((axis.max - v) / Math.max(1e-9, axis.max - axis.min)) * plotH;
  const years = quarters.map((q, i) => ({ q, i })).filter(({ q }) => q.endsWith('Q1'));

  const pathOf = (pts: (number | null)[]) => {
    let d = '';
    let pen = false;
    pts.forEach((v, i) => {
      if (v === null) {
        pen = false; // never draw through a quarter MBIE did not publish
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
      pen = true;
    });
    return d;
  };

  return (
    <div>
      <div className="sm-cap mono">
        Each quarter vs the same quarter a year earlier · {quarterLabel(quarters[0])} to{' '}
        {quarterLabel(quarters[quarters.length - 1])} · same scale in every cell · MBIE data to {quarterLabel(asOfQuarter)}
      </div>

      <div className="sm-grid">
        {series.map((s, k) => {
          let last = -1;
          for (let i = s.pts.length - 1; i >= 0; i--) if (s.pts[i] !== null) { last = i; break; }
          const lv = last >= 0 ? (s.pts[last] as number) : null;
          const tone = lv === null || Math.abs(lv) < flatBand ? 'var(--ink-muted)' : lv > 0 ? 'var(--pos)' : 'var(--neg)';
          const arrow = lv === null ? '' : Math.abs(lv) < flatBand ? '→' : lv > 0 ? '↗' : '↘';
          return (
            <figure key={s.code} className="sm-cell">
              <figcaption className="sm-head">
                <span className="sm-name">{s.name}</span>
                <span className="sm-val num" style={{ color: tone }}>
                  {lv === null ? '—' : `${arrow} ${formatSignedPct(lv)}`}
                </span>
              </figcaption>
              <div className="sm-plot">
                <div className="sm-yaxis" aria-hidden="true">
                  {axis.ticks.map((t) => (
                    <span key={t} style={{ top: `${(y(t) / H) * 100}%` }}>
                      {t > 0 ? `+${t}%` : `${t}%`}
                    </span>
                  ))}
                </div>
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
                  role="img"
                  aria-label={`${s.name}: annual % change by quarter, latest ${quarterLabel(quarters[last])} ${formatSignedPct(lv)}`}
                >
                  {axis.ticks.map((t) => (
                    <line
                      key={t}
                      x1={0}
                      y1={y(t)}
                      x2={W}
                      y2={y(t)}
                      stroke={t === 0 ? '#0B2545' : '#E2E5E9'}
                      strokeWidth={t === 0 ? 1.2 : 1}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <path d={pathOf(s.pts)} fill="none" stroke="#0B2545" strokeWidth={1.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  {lv !== null && <circle cx={x(last)} cy={y(lv)} r={3} fill="#fff" stroke="#0B2545" strokeWidth={1.6} />}
                </svg>
              </div>
              {k >= 4 && (
                <div className="sm-xaxis" aria-hidden="true">
                  {years.map(({ q, i }) => (
                    <span key={q} style={{ left: `${(x(i) / W) * 100}%` }}>
                      {q.slice(0, 4)}
                    </span>
                  ))}
                </div>
              )}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
