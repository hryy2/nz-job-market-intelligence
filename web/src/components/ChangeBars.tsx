import type { MajorChange } from '../data/headline';
import { formatSignedPct } from '../data/api';

// Annual-change bars, one row per group, ranked by change rate: analysis sections 03
// (ANZSCO major groups) and 05 (MBIE industries) draw with this, so the two read the same.
// Up / down colour only outside the ±flatBand band, which is grey. Each chart's zero line
// sits where its own data puts it; the band is always inside the track.
export function ChangeBars({ rows, flatBand, label }: { rows: MajorChange[]; flatBand: number; label: string }) {
  const vals = rows.map((b) => b.pct).filter((v): v is number => v !== null);
  const negMax = Math.max(flatBand, ...vals.map((v) => -v));
  const posMax = Math.max(flatBand, ...vals);
  const span = negMax + posMax;
  const pctX = (v: number) => ((v + negMax) / span) * 100;
  return (
    <div className="ind-list" role="list" aria-label={label}>
      {rows.map((b) => {
        const dir = b.pct === null ? null : changeDir(b.pct, flatBand);
        const cls = dir === 'up' ? 'pos' : dir === 'down' ? 'neg' : 'flat';
        const left = b.pct === null ? 0 : Math.min(pctX(0), pctX(b.pct));
        const w = b.pct === null ? 0 : Math.abs(pctX(b.pct) - pctX(0));
        return (
          <div key={b.code} role="listitem" className="ind-row">
            <span className="ind-name">{b.name}</span>
            <span className="ind-track" aria-hidden="true">
              <span className="ind-band" style={{ left: `${pctX(-flatBand)}%`, width: `${pctX(flatBand) - pctX(-flatBand)}%` }} />
              <span className="ind-zero" style={{ left: `${pctX(0)}%` }} />
              {b.pct !== null && <span className={`ind-bar ${cls}`} style={{ left: `${left}%`, width: `${w}%` }} />}
            </span>
            <span className={`ind-val num ${cls}`}>
              {b.pct === null ? '—' : `${dir === 'flat' ? '→' : dir === 'up' ? '↗' : '↘'} ${formatSignedPct(b.pct)}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// The flat band's direction, as ChangeBars colours it.
export function changeDir(pct: number, flatBand: number): 'up' | 'down' | 'flat' {
  return Math.abs(pct) < flatBand ? 'flat' : pct > 0 ? 'up' : 'down';
}
