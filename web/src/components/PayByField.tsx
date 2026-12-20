import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { formatNZDCompact, type ListingEntry } from '../data/api';

// Home page lead chart. Every published occupation with Tahatū pay is one dot (no
// aggregation, no sampling), at the midpoint of Tahatū's middle pay band, one row per
// Tahatū field, on a shared LINEAR dollar axis from $0. Pay is an absolute amount: the
// skew is part of what the chart says, so no log scale. The axis is cut at AXIS_MAX; an
// occupation beyond it is still drawn, pinned at the axis end with its name and actual
// value beside it -- never dropped, never lumped into "other". Occupations with no
// Tahatū pay are not drawn; the caller says how many.
//
// Drawn at the container's own pixel width so text stays legible: wide, row labels sit
// left of the plot and overflow names in a right gutter; narrow, both go on a line above
// each row. No animation; hover (or tap) shows the occupation and its pay range.

type Props = { listing: ListingEntry[] };

// Set from the measured distribution (2026-12-21, 2026-06 data): 29 occupations
// above $200k (24 medical specialists tied at $226,680), 4 above $250k. Cutting at
// $250k keeps the medical cluster on the axis and pins only those 4.
export const AXIS_MAX = 250000;
const TICKS = [0, 50000, 100000, 150000, 200000, 250000];
const FERN = '#15614B';
const NAVY = '#0B2545';

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// deterministic vertical spread inside a row, so dots stay put between renders
function jitter(code: string): number {
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 1000) / 1000 - 0.5;
}

const mid = (o: ListingEntry) => o.pay_mid_band_midpoint as number;

type Dot = { o: ListingEntry; x: number; y: number };

export function PayByField({ listing }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1256);
  const [hover, setHover] = useState<Dot | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(300, Math.round(el.clientWidth))));
    ro.observe(el);
    setWidth(Math.max(300, Math.round(el.clientWidth)));
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => {
    const withPay = listing.filter((o) => o.pay_mid_band_midpoint !== null);
    const fields = new Map<string, { name: string; occs: ListingEntry[] }>();
    for (const o of withPay) {
      if (!o.field) continue;
      const f = fields.get(o.field.code) ?? { name: o.field.name, occs: [] };
      f.occs.push(o);
      fields.set(o.field.code, f);
    }
    return [
      { key: 'all', name: 'All occupations', occs: withPay },
      ...[...fields.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, f]) => ({ key, ...f })),
    ].map((r) => ({
      ...r,
      med: median(r.occs.map(mid)),
      over: r.occs.filter((o) => mid(o) > AXIS_MAX).sort((a, b) => mid(b) - mid(a)),
    }));
  }, [listing]);

  const wide = width >= 720;
  const LABEL = wide ? Math.min(270, Math.round(width * 0.2)) : 0;
  const GUTTER = wide ? 200 : 14;
  const ROW = wide ? 40 : 30;
  const HEAD = wide ? 0 : 18; // narrow: label line above each row
  const LINE = 15;
  const plotL = LABEL + 6;
  const plotEnd = width - GUTTER;
  const x = (v: number) => plotL + (Math.min(v, AXIS_MAX) / AXIS_MAX) * (plotEnd - plotL);

  let y = 0;
  const placed = rows.map((r) => {
    // narrow: one line per pinned occupation under the row label, so no name is cut off
    const overH = wide ? r.over.length * LINE + 8 : r.over.length * LINE;
    const top = y;
    const band = wide ? Math.max(ROW, overH) : ROW;
    y += (wide ? band : HEAD + overH + ROW) + (r.key === 'all' ? 14 : 0);
    return { ...r, top, dotTop: top + (wide ? (band - ROW) / 2 : HEAD + overH) };
  });
  const plotH = y;
  const H = plotH + 30;

  // One position per dot, shared by drawing and hover. Wide: a pinned dot sits on its
  // name's line in the gutter, so marker and label line up.
  const posOf = (r: (typeof placed)[number], o: ListingEntry) => {
    const k = r.over.indexOf(o);
    if (k >= 0 && wide) return { x: plotEnd + 2, y: r.dotTop + (ROW - r.over.length * LINE) / 2 + LINE * k + LINE / 2 };
    return { x: x(mid(o)) + (k >= 0 ? 2 : 0), y: r.dotTop + ROW / 2 + jitter(o.code) * (ROW - 12) };
  };
  const dots: Dot[] = placed.flatMap((r) => r.occs.map((o) => ({ o, ...posOf(r, o) })));

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let best: Dot | null = null;
    let bd = 12 * 12;
    for (const d of dots) {
      const dd = (d.x - px) ** 2 + (d.y - py) ** 2;
      if (dd < bd) {
        bd = dd;
        best = d;
      }
    }
    setHover(best);
  };

  const sans = 'IBM Plex Sans, sans-serif';
  const mono = 'IBM Plex Mono, monospace';

  return (
    <div ref={wrapRef} className="pay-hero-chart">
      <svg
        width={width}
        height={H}
        viewBox={`0 0 ${width} ${H}`}
        style={{ display: 'block', touchAction: 'pan-y' }}
        role="img"
        aria-label={`Dot plot of pay for ${rows[0].occs.length} occupations by Tahatū field, linear axis from $0 cut at ${formatNZDCompact(AXIS_MAX)}`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {TICKS.map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={0} x2={x(t)} y2={plotH} stroke="#E2E8F0" />
            <text x={x(t)} y={plotH + 20} textAnchor={wide ? 'middle' : t === 0 ? 'start' : t === AXIS_MAX ? 'end' : 'middle'} fontFamily={mono} fontSize="12" fill="#64748B">
              {formatNZDCompact(t)}
            </text>
          </g>
        ))}
        {/* the cut */}
        <line x1={plotEnd} y1={0} x2={plotEnd} y2={plotH} stroke="#94A3B8" strokeDasharray="3 3" />

        {placed.map((r, i) => {
          const cy = r.dotTop + ROW / 2;
          const labelY = wide ? cy + 4 : r.top + 13;
          return (
            <g key={r.key}>
              {i === 1 && <line x1={0} y1={r.top - 7} x2={width} y2={r.top - 7} stroke={NAVY} strokeWidth={1} />}
              <text x={0} y={labelY} fontFamily={sans} fontSize={wide ? 13.5 : 12.5} fontWeight={i === 0 ? 600 : 400} fill="#334155">
                {r.name} <tspan fill="#64748B">({r.occs.length})</tspan>
              </text>
              {!wide &&
                r.over.map((o, k) => (
                  <text key={o.code} x={10} y={labelY + LINE * (k + 1)} fontFamily={sans} fontSize={12} fill="#334155">
                    ▸ {o.title_en} <tspan fontFamily={mono} fill={FERN}>{formatNZDCompact(mid(o))}</tspan>
                    <tspan fill="#64748B"> (beyond {formatNZDCompact(AXIS_MAX)})</tspan>
                  </text>
                ))}
              {r.occs
                .filter((o) => mid(o) <= AXIS_MAX)
                .map((o) => (
                  <circle key={o.code} cx={x(mid(o))} cy={cy + jitter(o.code) * (ROW - 12)} r={wide ? 3 : 2.4} fill={FERN} fillOpacity={i === 0 ? 0.2 : 0.42} />
                ))}
              {r.over.map((o) => {
                const { y: py } = posOf(r, o);
                const ly = py;
                return (
                  <g key={o.code}>
                    <path d={`M ${plotEnd - 1} ${py - 4} L ${plotEnd + 5} ${py} L ${plotEnd - 1} ${py + 4} Z`} fill={FERN} />
                    {wide && (
                      <text x={plotEnd + 12} y={ly + 4} fontFamily={sans} fontSize="12" fill="#334155">
                        {o.title_en} <tspan fontFamily={mono} fill={FERN}>{formatNZDCompact(mid(o))}</tspan>
                      </text>
                    )}
                  </g>
                );
              })}
              <line x1={x(r.med)} y1={cy - ROW / 2 + 4} x2={x(r.med)} y2={cy + ROW / 2 - 4} stroke={NAVY} strokeWidth={2.4} />
            </g>
          );
        })}

        {hover && <circle cx={hover.x} cy={hover.y} r={6} fill="none" stroke={NAVY} strokeWidth={2} pointerEvents="none" />}
      </svg>

      {hover && hover.o.pay && (
        <div
          className="pay-tip"
          role="status"
          style={{
            left: Math.min(Math.max(hover.x, 110), width - 110),
            top: hover.y,
          }}
        >
          <div className="pay-tip__t">{hover.o.title_en}</div>
          <div className="pay-tip__v">
            {formatNZDCompact(hover.o.pay.lower)} – {formatNZDCompact(hover.o.pay.upper)} a year
          </div>
          <div className="pay-tip__s">
            middle band {formatNZDCompact(hover.o.pay.mid_lower)} – {formatNZDCompact(hover.o.pay.mid_upper)} · Tahatū
          </div>
        </div>
      )}
    </div>
  );
}
