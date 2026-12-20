import { formatNZDCompact, type ListingEntry } from '../data/api';

// Every published occupation's pay (midpoint of Tahatū's middle band) as one dot, one
// row per Tahatū field, on a shared dollar axis. Shows where each field sits; occupations
// with no Tahatū pay are not drawn and are counted in the caption instead.

type Props = { listing: ListingEntry[] };

const ROW = 26;
const W = 880;
const LABEL = 250;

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
  ];
  const vals = withPay.map((o) => o.pay_mid_band_midpoint as number);
  // Log scale: a handful of occupations above $350k would otherwise squeeze the
  // rest into a third of the width. Every dot is still drawn.
  const lo = Math.min(...vals) * 0.95;
  const hi = Math.max(...vals) * 1.04;
  const plotW = W - LABEL - 12;
  const x = (v: number) => LABEL + ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * plotW;
  const ticks = [50000, 75000, 100000, 150000, 200000, 300000, 500000].filter((t) => t >= lo && t <= hi);
  const H = rows.length * ROW + 28;

  return (
    <div className="chart-card">
      <div style={{ fontWeight: 600, fontSize: '15.5px', color: 'var(--navy)' }}>
        Pay across {listing.length} occupations, by Tahatū field
      </div>
      <div className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-4)' }}>
        One dot per occupation: the midpoint of Tahatū's middle pay band, NZD a year, log scale · | = median of the row (our
        calculation) · {noPay} occupations have no Tahatū pay and are not drawn
      </div>
      <div className="chart-scroll" style={{ marginTop: '12px' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: '620px', height: 'auto', display: 'block' }} role="img"
          aria-label="Dot plot of occupation pay by Tahatū field">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} y1={0} x2={x(t)} y2={rows.length * ROW} stroke="#E2E8F0" />
              <text x={x(t)} y={rows.length * ROW + 18} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="#64748B">
                {formatNZDCompact(t)}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const cy = i * ROW + ROW / 2;
            const med = median(r.occs.map((o) => o.pay_mid_band_midpoint as number));
            return (
              <g key={r.key}>
                {i === 1 && <line x1={0} y1={i * ROW} x2={W} y2={i * ROW} stroke="#0B2545" strokeWidth={1} />}
                <text x={0} y={cy + 4} fontFamily="IBM Plex Sans, sans-serif" fontSize="12.5" fontWeight={i === 0 ? 600 : 400} fill="#334155">
                  {r.name} <tspan fill="#64748B">({r.occs.length})</tspan>
                </text>
                {r.occs.map((o) => (
                  <circle
                    key={o.code}
                    cx={x(o.pay_mid_band_midpoint as number)}
                    cy={cy + jitter(o.code)}
                    r={2.6}
                    fill="#15614B"
                    fillOpacity={i === 0 ? 0.22 : 0.4}
                  >
                    <title>
                      {o.title_en}: {formatNZDCompact(o.pay_mid_band_midpoint as number)}
                    </title>
                  </circle>
                ))}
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
