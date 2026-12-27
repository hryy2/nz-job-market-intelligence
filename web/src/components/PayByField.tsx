import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { formatNZD, formatNZDCompact, formatNZDk1, type ListingEntry } from '../data/api';

// Analysis 01, and the first steps of the home page's pay story: one range bar per Tahatū
// field (plus "All occupations" on top), marked with five numbers computed from the occupations in that row:
// lowest, 25th percentile, median, 75th percentile, highest.
//
// Each occupation's value is the midpoint of Tahatū's middle pay band (our calculation,
// meta.comparisons.pay_mid_band_midpoint). The five numbers use the NEAREST-RANK method:
// every one of them is the value of one real occupation in the row. Nothing is
// interpolated (so the median of an even count is the lower middle value, not an
// average of two), nothing is estimated, and no mark stands for no occupation.
//
// Rows are Tahatū fields (occupations.json `field`), never ANZSCO groups: pay comes from
// Tahatū, and grouping it by ANZSCO would route it through the model-made mapping.
//
// Linear axis from $0, cut at AXIS_MAX. A mark beyond the cut (only ever a row's highest)
// is pinned at the axis end with its occupation's name and real value. No animation;
// hover, tap or keyboard focus on a row shows its five numbers and occupation count.

// Set from the measured distribution (2026-12-21, 2026-06 data): 4 occupations above $250k.
export const AXIS_MAX = 250000;
const TICKS = [0, 50000, 100000, 150000, 200000, 250000];

export const payValue = (o: ListingEntry) => o.pay_mid_band_midpoint as number;

// Nearest-rank quantile on a sorted array: the ceil(q * n)-th smallest value (1-based),
// q = 0 gives the smallest. Always an element of the array.
// NaN for an empty list (callers treat it as no value; never thrown at render time).
export function nearestRank(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  const k = Math.max(1, Math.ceil(q * sorted.length));
  return sorted[k - 1];
}

const QS = [0, 0.25, 0.5, 0.75, 1] as const;
const Q_NAMES = ['Lowest', '25th percentile', 'Median', '75th percentile', 'Highest'];

export type FiveNum = [number, number, number, number, number];

// null if the checks below fail: the row is then not drawn. build_data.py asserts the same
// checks on every row 01 and 02 draw, so on published data this never happens.
export function fiveNumbers(values: number[]): FiveNum | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const f = QS.map((q) => nearestRank(s, q)) as FiveNum;
  // every number must be some occupation's own value (holds by construction; checked anyway)
  if (f.some((v) => !values.includes(v))) return null;
  // ...and must reproduce its quantile, counted the way the site's mid-rank percentile
  // counts (below / equal): the drawn value's block of ties has to straddle q, i.e.
  // below/n < q <= (below + equal)/n. The two methods answer different questions
  // (CLAUDE.md 比较字段) but must agree on the same values.
  const n = s.length;
  const ok = QS.every((q, k) => {
    const below = s.filter((x) => x < f[k]).length;
    const equal = s.filter((x) => x === f[k]).length;
    return q === 0 ? below === 0 : below / n < q && q <= (below + equal) / n;
  });
  return ok ? f : null;
}

export type RangeGroup = { key: string; name: string; occs: ListingEntry[] };
type Row = RangeGroup & { five: FiveNum; maxNames: string[] };

const LABEL_W = 245;
const GAP = 20;
const GUTTER = 190;
const CHAR = 7.3; // JetBrains Mono at 12px

// Push labels apart so none overlap, keeping their order and staying inside [0, w].
function spread(centres: number[], widths: number[], w: number, gap = 6): number[] {
  const left = centres.map((c, i) => c - widths[i] / 2);
  for (let i = 0; i < left.length; i++) {
    if (i > 0) left[i] = Math.max(left[i], left[i - 1] + widths[i - 1] + gap);
    left[i] = Math.max(0, left[i]);
  }
  for (let i = left.length - 1; i >= 0; i--) {
    const maxLeft = i === left.length - 1 ? w - widths[i] : left[i + 1] - gap - widths[i];
    left[i] = Math.min(left[i], maxLeft);
  }
  return left;
}

// 01's rows: "All occupations" on top, then one per Tahatū field (sorted by field code).
// Shared by section 01 and the home page's pay story, so both draw the same rows.
export function fieldGroups(listing: ListingEntry[]): RangeGroup[] {
  const withPay = listing.filter((o) => o.pay_mid_band_midpoint !== null);
  const byField = new Map<string, { name: string; occs: ListingEntry[] }>();
  for (const o of withPay) {
    if (!o.field) continue;
    const f = byField.get(o.field.code) ?? { name: o.field.name, occs: [] };
    f.occs.push(o);
    byField.set(o.field.code, f);
  }
  return [
    { key: 'all', name: 'All occupations', occs: withPay },
    ...[...byField.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, f]) => ({ key, ...f })),
  ];
}

export function PayByField({ listing }: { listing: ListingEntry[] }) {
  const groups: RangeGroup[] = useMemo(() => fieldGroups(listing), [listing]);
  return <PayRangeRows groups={groups} firstIsAll />;
}

// The marks, drawn as they look in the chart. values: the median's figure is printed above
// it (not in dense rows, which print no figures).
export function PayKey({ values = true }: { values?: boolean }) {
  return (
    <p className="pf-key__marks mono">
      <span><i className="pf-key__end" aria-hidden="true" />lowest · highest</span>
      <span><i className="pf-key__box" aria-hidden="true" />25th–75th percentile</span>
      <span><i className="pf-key__med" aria-hidden="true" />{values ? 'median, value above' : 'median'}</span>
      <span>▸ highest, beyond {formatNZDCompact(AXIS_MAX)}</span>
    </p>
  );
}

// Which rows a step of the home page's pay story lights; the rest fade to grey.
// rows: those rows, by key. pins: every ▸ mark beyond the cut (and the cut line), nothing else.
export type RangeLit = { rows?: readonly string[]; pins?: boolean };

// A vertical ruler for the pay story's step 4: a thin dashed navy line at one value (the higher
// median), from the first row's median down through the second row's, so the second median is
// seen to sit left of it. Navy, not a colour: green / red / grey mean up / flat / down on this site.
export type RangeRuler = { at: number; rows: readonly [string, string] };

// Compact rows for the home page's pay story (2026-12-25): no figures drawn on the bars (the
// story's text quotes them; hover or focus still shows a row's five numbers) and shorter rows,
// so 13 rows fit in a pinned panel. Wide: label to the left. Narrow: label on its own line
// above the bar (a left column made the field names wrap to three lines and left the plot
// about 200px at 390). Same marks, same axis.
const DENSE = { labelWide: 200, gapWide: 20, pinNarrow: 10 };

// The drawing itself, shared by every pay range chart (analysis 01 by field, 02 by training
// time, and the home page's pay story): same marks, same nearest-rank five numbers, same axis
// and cut. pinGutter keeps the right-hand room for ▸ names even when no row needs it, so two
// sets of rows drawn at one width get exactly the same axis (the story swaps field rows for
// training rows and its axis must not move).
export function PayRangeRows({
  groups,
  firstIsAll = false,
  dense = false,
  pinGutter = false,
  lit,
  ruler,
}: {
  groups: RangeGroup[];
  firstIsAll?: boolean;
  dense?: boolean;
  pinGutter?: boolean;
  lit?: RangeLit;
  ruler?: RangeRuler;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1096);
  const [hover, setHover] = useState<{ key: string; x: number } | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(280, Math.round(el.clientWidth)));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  const rows: Row[] = useMemo(
    () =>
      groups.flatMap((r) => {
        const five = fiveNumbers(r.occs.map(payValue));
        if (!five) return []; // a row that fails its checks is left out, never thrown
        return [{ ...r, five, maxNames: r.occs.filter((o) => payValue(o) === five[4]).map((o) => o.title_en) }];
      }),
    [groups]
  );

  const wide = width >= 720;
  const anyPinned = pinGutter || rows.some((r) => r.five[4] > AXIS_MAX);
  const plotW = dense
    ? wide
      ? width - DENSE.labelWide - DENSE.gapWide - (anyPinned ? GUTTER : 12)
      : width - (anyPinned ? DENSE.pinNarrow : 4)
    : wide
      ? width - LABEL_W - GAP - (anyPinned ? GUTTER : 12)
      : width - 4;
  const x = (v: number) => (Math.min(v, AXIS_MAX) / AXIS_MAX) * plotW;
  const H = dense ? (wide ? 30 : 18) : 62;
  const CY = dense ? H / 2 : 27;
  // dense marks are a little shorter, to fit the shorter rows
  const [endH, boxH, medH] = dense ? (wide ? [6, 7, 10] : [4, 5, 8]) : [7, 8, 12];
  // axis labels: every tick when there is room, else $0, the middle tick and the cut
  const shownTicks = plotW / (TICKS.length - 1) >= 48 ? TICKS : TICKS.filter((t, i) => i === 0 || t === AXIS_MAX || i === Math.floor(TICKS.length / 2) - 1);
  // ruler: placed from the two rows' drawn positions after layout (the rows are separate
  // elements, and in narrow rows a label sits between them); left out if either row is missing
  const [rulerBox, setRulerBox] = useState<{ left: number; top: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    let box: { left: number; top: number; height: number } | null = null;
    if (wrap && ruler) {
      const plotOf = (key: string) =>
        wrap.querySelector<HTMLElement>(`.pf-row[data-key="${CSS.escape(key)}"] .pf-plot`);
      const a = plotOf(ruler.rows[0]);
      const b = plotOf(ruler.rows[1]);
      if (a && b) {
        const w = wrap.getBoundingClientRect();
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        const top = Math.round(ra.top - w.top + CY - medH);
        box = { left: Math.round(ra.left - w.left + x(ruler.at)), top, height: Math.round(rb.top - w.top + CY + medH) - top };
      }
    }
    setRulerBox((prev) =>
      prev === box || (prev && box && prev.left === box.left && prev.top === box.top && prev.height === box.height) ? prev : box
    );
  });
  const cls = ['pf', dense && 'pf--dense', dense && !wide && 'pf--stack', lit && (lit.pins ? 'pf--pins' : 'pf--focus')]
    .filter(Boolean)
    .join(' ');
  const vars = dense && wide ? ({ '--pf-label': `${DENSE.labelWide}px`, '--pf-gap': `${DENSE.gapWide}px` } as CSSProperties) : undefined;

  return (
    <div ref={wrapRef} className={cls} style={vars}>
      {rows.map((r, i) => {
        const [lo, q1, md, q3, hi] = r.five;
        const pinned = hi > AXIS_MAX;
        const below = pinned ? [lo, q1, q3] : [lo, q1, q3, hi];
        const texts = below.map((v) => formatNZDk1(v));
        const widths = texts.map((t) => t.length * CHAR);
        const lefts = spread(below.map(x), widths, pinned ? x(AXIS_MAX) - 10 : plotW);
        const mdText = formatNZDk1(md);
        const mdW = mdText.length * CHAR + 2;
        const mdLeft = Math.min(Math.max(0, x(md) - mdW / 2), plotW - mdW);
        const label = `${r.name}: ${r.occs.length} occupations with Tahatū pay. ${Q_NAMES.map((n, k) => `${n} ${formatNZD(r.five[k])}`).join(', ')} (highest: ${r.maxNames.join(', ')}).`;
        const on = hover?.key === r.key;
        const isLit = !!lit && (lit.pins ? pinned : !!lit.rows?.includes(r.key));
        return (
          <div
            key={r.key}
            data-key={ruler ? r.key : undefined}
            className={`pf-row${firstIsAll && i === 0 ? ' pf-row--all' : ''}${on ? ' is-on' : ''}${isLit ? ' is-lit' : ''}`}
            tabIndex={0}
            aria-label={label}
            onPointerMove={(e) => {
              const box = (e.currentTarget.querySelector('.pf-plot') as HTMLElement).getBoundingClientRect();
              setHover({ key: r.key, x: Math.min(Math.max(e.clientX - box.left, 0), plotW) });
            }}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover({ key: r.key, x: x(md) })}
            onBlur={() => setHover(null)}
          >
            <div className="pf-label">
              {r.name} <span className="pf-n num">({r.occs.length})</span>
            </div>
            <div className="pf-plot">
              <svg width={plotW} height={H} viewBox={`0 0 ${plotW} ${H}`} aria-hidden="true" style={{ overflow: 'visible' }}>
                {TICKS.map((t) => (
                  <line key={t} x1={x(t)} x2={x(t)} y1={0} y2={H} className="pf-grid" />
                ))}
                <line x1={x(AXIS_MAX)} x2={x(AXIS_MAX)} y1={0} y2={H} className="pf-cut" />
                {/* lowest to highest */}
                <line x1={x(lo)} x2={x(hi)} y1={CY} y2={CY} className="pf-rail" />
                <line x1={x(lo)} x2={x(lo)} y1={CY - endH} y2={CY + endH} className="pf-end" />
                {pinned ? (
                  <path d={`M ${x(AXIS_MAX) - 1} ${CY - 6} L ${x(AXIS_MAX) + 7} ${CY} L ${x(AXIS_MAX) - 1} ${CY + 6} Z`} className="pf-pin" />
                ) : (
                  <line x1={x(hi)} x2={x(hi)} y1={CY - endH} y2={CY + endH} className="pf-end" />
                )}
                {/* 25th to 75th percentile */}
                <rect x={x(q1)} y={CY - boxH} width={Math.max(1, x(q3) - x(q1))} height={boxH * 2} rx={2} className="pf-box" />
                {/* median */}
                <line x1={x(md)} x2={x(md)} y1={CY - medH} y2={CY + medH} className="pf-med" />
                {!dense && (
                  <text x={mdLeft + mdW / 2} y={10} textAnchor="middle" className="pf-mdt">
                    {mdText}
                  </text>
                )}
                {!dense && below.map((v, k) => {
                  const cx = lefts[k] + widths[k] / 2;
                  const moved = Math.abs(cx - x(v)) > 3;
                  return (
                    <g key={k}>
                      {moved && <line x1={x(v)} x2={cx} y1={CY + 9} y2={CY + 15} className="pf-leader" />}
                      <text x={cx} y={CY + 28} textAnchor="middle" className="pf-t">
                        {texts[k]}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {on && hover && (
                <div className="pf-tip" role="status" style={{ left: Math.min(Math.max(hover.x, 120), Math.max(120, plotW - 120)) }}>
                  <div className="pf-tip__t">{r.name}</div>
                  <div className="pf-tip__s">{r.occs.length} occupations with Tahatū pay</div>
                  <dl>
                    {Q_NAMES.map((n, k) => (
                      <div key={n}>
                        <dt>{n}</dt>
                        <dd className="num">{formatNZD(r.five[k])}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
            {pinned && !(dense && !wide) && (
              <div className="pf-pinned">
                ▸ {r.maxNames.join(', ')} <span className="num">{formatNZDk1(hi)}</span>
                {!wide && <span className="pf-pinned__note"> (highest, beyond {formatNZDCompact(AXIS_MAX)})</span>}
              </div>
            )}
          </div>
        );
      })}
      {ruler && rulerBox && <div className="pf-ruler" aria-hidden="true" style={rulerBox} />}
      <div className="pf-axis" aria-hidden="true">
        <div style={{ width: plotW }}>
          {shownTicks.map((t) => (
            <span key={t} style={{ left: x(t) }} className={t === 0 ? 'is-first' : t === AXIS_MAX ? 'is-last' : ''}>
              {formatNZDCompact(t)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
