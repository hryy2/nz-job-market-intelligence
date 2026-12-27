import { useEffect, useRef, useState } from 'react';
import { formatSignedPct, quarterLabel, type MajorPoint } from '../data/api';
import { fitAxis } from './axis';

export const WINDOW = 16; // last four years of quarters

// groups: the series to draw, all on one quarter axis (03–04: the eight ANZSCO major groups;
// 06: MBIE's five skill levels; each section its own chart and y axis, never one with the other).
// flatBand: |change| below it is drawn as flat (our band, meta.comparisons.demand_direction).
// order: group codes in the order to draw the cells (03–04 and 06 pass the bars' ranking,
// so a row on the left and its cell on the right come in the same order); default by code.
export type TrendGroup = { code: string; name: string; series: MajorPoint[] };
type Props = { groups: TrendGroup[]; flatBand: number; order?: string[] };

// Height of a cell's plot for a given width: the old 220 x 120 proportions, kept between
// 84 and 120 px so the four 12 px y labels of a narrow cell stay apart and wide cells do not tower.
const plotHeight = (w: number) => Math.max(84, Math.min(120, Math.round(w * 0.545)));

// Annual % change (yoy_pct) of a set of MBIE series as small multiples on one shared
// y axis, so the cells compare change rates directly. The section's limits line says so
// (CLAUDE.md hard constraint 1: wherever series sit together, say what is compared).
// Drawn 1:1 in pixels at each cell's measured width (no viewBox scaling), so the end dot
// keeps its radius at any width. Each cell carries data-g (the group code) and is focusable,
// for the hover / focus link with the bars beside it (sections 03–04 and 06).
export function MajorTrendChart({ groups, flatBand, order }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const measure = () => {
      const plot = grid.querySelector<HTMLElement>('.sm-plot');
      if (plot) setW(Math.floor(plot.getBoundingClientRect().width));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    // a change in the number of columns (06: five or three) resizes the cells but not
    // always the grid, so watch a cell's plot too
    const plot = grid.querySelector('.sm-plot');
    if (plot) ro.observe(plot);
    return () => ro.disconnect();
  }, []);

  const byKey = Object.fromEntries(groups.map((g) => [g.code, g]));
  const byCode = Object.keys(byKey).sort();
  const codes = order && order.length === byCode.length ? order : byCode;
  const full = byKey[byCode[0]].series;
  const start = Math.max(0, full.length - WINDOW);
  const quarters = full.slice(start).map((p) => p.quarter);
  const series = codes.map((c) => ({
    code: c,
    name: byKey[c].name,
    pts: byKey[c].series.slice(start).map((p) => p.yoy_pct),
  }));

  const vals = series.flatMap((s) => s.pts).filter((v): v is number => v !== null);
  const axis = fitAxis(vals, 4);

  const H = plotHeight(W);
  const padT = 6;
  const padB = 4;
  const padR = 4; // room for the end dot
  const plotH = H - padT - padB;
  const x = (i: number) => (quarters.length <= 1 ? W / 2 : (i / (quarters.length - 1)) * (W - padR));
  const y = (v: number) => padT + ((axis.max - v) / Math.max(1e-9, axis.max - axis.min)) * plotH;
  // Year labels at each Q1; in narrow cells (under ~40 px a year) every other year, so
  // the 12 px labels never touch.
  const q1 = quarters.map((q, i) => ({ q, i })).filter(({ q }) => q.endsWith('Q1'));
  const perYear = q1.length > 1 ? x(q1[1].i) - x(q1[0].i) : W;
  const years = perYear < 40 ? q1.filter((_, j) => (q1.length - 1 - j) % 2 === 0) : q1;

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
    // Five cells (06) get their own grid: five across, or three and two, never a row of one
    // (CSS .sm-grid--5). Eight (03–04) keep four by two.
    <div className={`sm-grid${series.length === 5 ? ' sm-grid--5' : ''}`} ref={gridRef}>
      {series.map((s) => {
        let last = -1;
        for (let i = s.pts.length - 1; i >= 0; i--) if (s.pts[i] !== null) { last = i; break; }
        const lv = last >= 0 ? (s.pts[last] as number) : null;
        const tone = lv === null || Math.abs(lv) < flatBand ? 'var(--ink-muted)' : lv > 0 ? 'var(--pos)' : 'var(--neg)';
        const arrow = lv === null ? '' : Math.abs(lv) < flatBand ? '→' : lv > 0 ? '↗' : '↘';
        return (
          <figure key={s.code} className="sm-cell" data-g={s.code} tabIndex={0}>
            <figcaption className="sm-head">
              <span className="sm-name">{s.name}</span>
              <span className="sm-val num" style={{ color: tone }}>
                {lv === null ? '—' : `${arrow} ${formatSignedPct(lv)}`}
              </span>
            </figcaption>
            <div className="sm-plot" style={{ height: `${H}px` }}>
              <div className="sm-yaxis" aria-hidden="true">
                {axis.ticks.map((t) => (
                  <span key={t} style={{ top: `${y(t)}px` }}>
                    {t > 0 ? `+${t}%` : `${t}%`}
                  </span>
                ))}
              </div>
              {W > 0 && (
                <svg
                  width={W}
                  height={H}
                  viewBox={`0 0 ${W} ${H}`}
                  style={{ display: 'block', overflow: 'visible' }}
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
                    />
                  ))}
                  <path d={pathOf(s.pts)} fill="none" stroke="#0B2545" strokeWidth={1.8} strokeLinejoin="round" />
                  {lv !== null && <circle cx={x(last)} cy={y(lv)} r={3} fill="#fff" stroke="#0B2545" strokeWidth={1.6} />}
                </svg>
              )}
            </div>
            {/* every cell has year labels; CSS shows them on the bottom row only (4 or 2 columns) */}
            <div className="sm-xaxis" aria-hidden="true">
              {years.map(({ q, i }) => (
                <span key={q} style={{ left: `${x(i)}px` }}>
                  {q.slice(0, 4)}
                </span>
              ))}
            </div>
          </figure>
        );
      })}
    </div>
  );
}
