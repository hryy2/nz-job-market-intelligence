import { useId } from 'react';
import { formatIndex, quarterLabel, type MajorDemand } from '../data/api';
import { fitAxis } from './axis';

// Home hero background: the MBIE national quarterly job-ad index of all 8 ANZSCO major
// groups (demand/major.json, index_value), every quarter from Dec 2010 to the latest,
// exactly as published: straight segments between quarters, no smoothing, no
// interpolation, a gap wherever a value is null. Linear y axis that contains 0.
// Every series starts at 100 at Dec 2010 (asserted in etl_jobs_online.py), so the lines
// leave one shared point. Levels compare only as change since Dec 2010, never as size
// (CLAUDE.md hard constraint 1); the caption under the hero says so.
// Two lines are brighter by a stated rule: the highest and the lowest in the latest quarter.
// Entry animation (once, never repeated): a clip rectangle widens from left to right, so it
// only controls how far along the time axis the lines are shown; the paths never change.
// prefers-reduced-motion: no animation, lines shown whole (index.css).

const VB_W = 1000;
const VB_H = 1000;

export type HeroSeries = { code: string; name: string; latest: number | null; rank: 'high' | 'low' | null };

export function heroSeries(major: MajorDemand): HeroSeries[] {
  const codes = Object.keys(major.groups).sort();
  const latest = codes.map((c) => {
    const s = major.groups[c].series;
    return { code: c, name: major.groups[c].name, latest: s[s.length - 1]?.index_value ?? null };
  });
  const withVal = latest.filter((s) => s.latest !== null);
  const hi = withVal.reduce((a, b) => (b.latest! > a.latest! ? b : a), withVal[0]);
  const lo = withVal.reduce((a, b) => (b.latest! < a.latest! ? b : a), withVal[0]);
  return latest.map((s) => ({ ...s, rank: s === hi ? 'high' : s === lo ? 'low' : null }));
}

export const HERO_COLOUR = { high: '#34E8A4', low: '#7CC6FE', other: 'rgba(226, 232, 240, 0.34)' };

export function HeroLines({ major }: { major: MajorDemand }) {
  const codes = Object.keys(major.groups).sort();
  if (codes.length !== 8) throw new Error(`hero expects 8 ANZSCO major groups, got ${codes.length}`);
  const quarters = major.groups[codes[0]].series.map((p) => p.quarter);
  for (const c of codes) {
    const q = major.groups[c].series.map((p) => p.quarter);
    if (q.join() !== quarters.join()) throw new Error(`major group ${c}: quarters differ from group ${codes[0]}`);
    if (major.groups[c].series[0].index_value !== 100) throw new Error(`major group ${c} does not start at 100`);
  }
  const ranked = heroSeries(major);
  const vals = codes.flatMap((c) => major.groups[c].series.map((p) => p.index_value)).filter((v): v is number => v !== null);
  const axis = fitAxis(vals, 4, 0.04);
  const x = (i: number) => (quarters.length <= 1 ? 0 : (i / (quarters.length - 1)) * VB_W);
  const y = (v: number) => ((axis.max - v) / (axis.max - axis.min)) * VB_H;

  const pathOf = (pts: (number | null)[]) => {
    let d = '';
    let pen = false;
    pts.forEach((v, i) => {
      if (v === null) {
        pen = false; // never draw through a quarter with no figure
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(2)},${y(v).toFixed(2)}`;
      pen = true;
    });
    return d;
  };

  // highlighted lines drawn last, on top
  const order = [...ranked].sort((a, b) => (a.rank ? 1 : 0) - (b.rank ? 1 : 0));
  const last = quarters.length - 1;
  const clipId = `hero-clip-${useId().replace(/:/g, '')}`;
  const label = ranked
    .map((s) => `${s.name} ${s.latest === null ? 'no figure' : formatIndex(s.latest)}`)
    .join('; ');

  return (
    <div className="hero__chart">
      <svg
        className="hero__svg"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`MBIE job-ad index, eight ANZSCO major groups, Dec 2010 = 100, ${quarterLabel(quarters[last])}: ${label}.`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect className="hero__reveal" x={-20} y={-100} width={VB_W + 40} height={VB_H + 200} />
          </clipPath>
        </defs>
        <line
          x1={0}
          x2={VB_W}
          y1={y(100)}
          y2={y(100)}
          stroke="rgba(226, 232, 240, 0.28)"
          strokeDasharray="3 5"
          vectorEffect="non-scaling-stroke"
        />
        <g clipPath={`url(#${clipId})`}>
        {order.map((s) => (
          <path
            key={s.code}
            d={pathOf(major.groups[s.code].series.map((p) => p.index_value))}
            fill="none"
            stroke={s.rank ? HERO_COLOUR[s.rank] : HERO_COLOUR.other}
            strokeWidth={s.rank ? 2 : 1.2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        </g>
      </svg>
      <span className="hero__base mono" style={{ top: `${(y(100) / VB_H) * 100}%` }}>
        100 = Dec 2010
      </span>
      {ranked
        .filter((s) => s.rank && s.latest !== null)
        .map((s) => (
          <span
            key={s.code}
            className="hero__end mono"
            style={{ top: `${(y(s.latest!) / VB_H) * 100}%`, color: HERO_COLOUR[s.rank!] }}
          >
            {formatIndex(s.latest!)}
          </span>
        ))}
    </div>
  );
}
