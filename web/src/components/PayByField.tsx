import { formatNZDCompact, type ListingEntry } from '../data/api';

// Every published occupation's pay (midpoint of Tahatū's middle band) as one dot, one
// row per Tahatū field, on a shared LINEAR dollar axis from $0. Pay is an absolute
// amount: the skew (most occupations between $50k and $120k, a few far above) is
// part of what the chart says, so no log scale. The axis is cut at AXIS_MAX; an
// occupation beyond it is still drawn, pinned at the right end of the axis with its
// name and actual value beside it -- never dropped, never lumped into "other".
// Occupations with no Tahatū pay are not drawn and are counted in the caption.

type Props = { listing: ListingEntry[] };

const ROW = 26;
const LINE = 14; // height of one overflow label line
const W = 900;
const LABEL = 250;
const GUTTER = 210; // right of the axis end: overflow names and values
// Set from the measured distribution (2026-12-21, 2026-06 data): 29 occupations
// above $200k (24 medical specialists tied at $226,680), 4 above $250k. Cutting at
// $250k keeps the medical cluster on the axis and pins only those 4.
const AXIS_MAX = 250000;

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// deterministic vertical spread inside a row, so dots stay put between renders
function jitter(code: string): number {
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ((h % 1000) / 1000 - 0.5) * (ROW - 10);
}

const pay = (o: ListingEntry) => o.pay_mid_band_midpoint as number;

export function PayByField({ listing }: Props) {
  const withPay = listing.filter((o) => o.pay_mid_band_midpoint !== null);
  const noPay = listing.length - withPay.length;
  const fields = new Map<string, { name: string; occs: ListingEntry[] }>();
  for (const o of withPay) {
    if (!o.field) continue;
    const f = fields.get(o.field.code) ?? { name: o.field.name, occs: [] };
    f.occs.push(o);
    fields.set(o.field.code, f);
  }
  const rows = [
    { key: 'all', name: 'All occupations', occs: withPay },
    ...[...fields.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, f]) => ({ key, ...f })),
  ].map((r) => {
    const over = r.occs.filter((o) => pay(o) > AXIS_MAX).sort((a, b) => pay(b) - pay(a));
    return { ...r, over, h: Math.max(ROW, over.length * LINE + 8) };
  });
  const totalOver = rows[0].over.length;
  const plotEnd = W - GUTTER;
  const x = (v: number) => LABEL + (Math.min(v, AXIS_MAX) / AXIS_MAX) * (plotEnd - LABEL);
  const ticks = [0, 50000, 100000, 150000, 200000, 250000].filter((t) => t <= AXIS_MAX);
  let y = 0;
  const placed = rows.map((r) => {
    const top = y;
    y += r.h;
    return { ...r, top };
  });
  const plotH = y;
  const H = plotH + 28;

  return (
    <div className="chart-card">
      <div style={{ fontWeight: 600, fontSize: '15.5px', color: 'var(--navy)' }}>
        Pay across {listing.length} occupations, by Tahatū field · axis cut at {formatNZDCompact(AXIS_MAX)}
      </div>
      <div className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-4)' }}>
        One dot per occupation: the midpoint of Tahatū's middle pay band, NZD a year, linear scale from $0 · the{' '}
        {totalOver} above {formatNZDCompact(AXIS_MAX)} are pinned at the axis end (▸) with their actual values · | = median of the
        row (our calculation) · {noPay} occupations have no Tahatū pay and are not drawn
      </div>
      <div className="chart-scroll" style={{ marginTop: '12px' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: '680px', height: 'auto', display: 'block' }} role="img"
          aria-label={`Dot plot of occupation pay by Tahatū field, linear axis cut at ${formatNZDCompact(AXIS_MAX)}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} y1={0} x2={x(t)} y2={plotH} stroke="#E2E8F0" />
              <text x={x(t)} y={plotH + 18} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="#64748B">
                {formatNZDCompact(t)}
              </text>
            </g>
          ))}
          {/* the cut: a break mark at the axis end */}
          <line x1={plotEnd} y1={0} x2={plotEnd} y2={plotH} stroke="#94A3B8" strokeDasharray="3 3" />
          {placed.map((r, i) => {
            const cy = r.top + ROW / 2;
            const med = median(r.occs.map(pay));
            return (
              <g key={r.key}>
                {i === 1 && <line x1={0} y1={r.top} x2={W} y2={r.top} stroke="#0B2545" strokeWidth={1} />}
                <text x={0} y={cy + 4} fontFamily="IBM Plex Sans, sans-serif" fontSize="12.5" fontWeight={i === 0 ? 600 : 400} fill="#334155">
                  {r.name} <tspan fill="#64748B">({r.occs.length})</tspan>
                </text>
                {r.occs
                  .filter((o) => pay(o) <= AXIS_MAX)
                  .map((o) => (
                    <circle key={o.code} cx={x(pay(o))} cy={cy + jitter(o.code)} r={2.6} fill="#15614B" fillOpacity={i === 0 ? 0.22 : 0.4}>
                      <title>
                        {o.title_en}: {formatNZDCompact(pay(o))}
                      </title>
                    </circle>
                  ))}
                {r.over.map((o, k) => {
                  const ly = r.top + 4 + LINE * k + LINE / 2;
                  return (
                    <g key={o.code}>
                      <path d={`M ${plotEnd - 1} ${ly - 4} L ${plotEnd + 5} ${ly} L ${plotEnd - 1} ${ly + 4} Z`} fill="#15614B" />
                      <text x={plotEnd + 10} y={ly + 4} fontFamily="IBM Plex Sans, sans-serif" fontSize="11.5" fill="#334155">
                        {o.title_en} <tspan fontFamily="IBM Plex Mono, monospace" fill="#15614B">{formatNZDCompact(pay(o))}</tspan>
                      </text>
                    </g>
                  );
                })}
                <line x1={x(med)} y1={cy - ROW / 2 + 3} x2={x(med)} y2={cy + ROW / 2 - 3} stroke="#0B2545" strokeWidth={2.2}>
                  <title>
                    {r.name} median {formatNZDCompact(med)}
                  </title>
                </line>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
