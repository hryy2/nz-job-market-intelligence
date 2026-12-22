import type { MajorChange } from '../data/headline';
import { formatSignedPct } from '../data/api';

// Annual-change bars, one row per group, ranked by change rate: analysis sections 03
// (ANZSCO major groups) and 05 (MBIE industries) draw with this, so the two read the same.
// Up / down colour only outside the ±flatBand band, which is grey. Each chart's zero line
// sits where its own data puts it; the band is always inside the track.
// sinceBase (05 only): one more column, each row's change since its own Dec 2010 level
// (index − 100), as plain numbers: no second chart, no up/down colour.
// linked (03–04 only): each row carries data-g (the group code) and is focusable, for the
// hover / focus link with the small charts beside it (LinkedGroups).
export function ChangeBars({
  rows,
  flatBand,
  label,
  sinceBase = false,
  linked = false,
}: {
  rows: MajorChange[];
  flatBand: number;
  label: string;
  sinceBase?: boolean;
  linked?: boolean;
}) {
  const vals = rows.map((b) => b.pct).filter((v): v is number => v !== null);
  const negMax = Math.max(flatBand, ...vals.map((v) => -v));
  const posMax = Math.max(flatBand, ...vals);
  const span = negMax + posMax;
  const pctX = (v: number) => ((v + negMax) / span) * 100;
  return (
    <div className={`ind-list${sinceBase ? ' ind-list--base' : ''}`} role="list" aria-label={label}>
      {sinceBase && (
        <div className="ind-row ind-head mono" aria-hidden="true">
          <span className="ind-name" />
          <span />
          <span className="ind-val">vs year before</span>
          <span className="ind-base">since Dec 2010</span>
        </div>
      )}
      {rows.map((b) => {
        const dir = b.pct === null ? null : changeDir(b.pct, flatBand);
        const cls = dir === 'up' ? 'pos' : dir === 'down' ? 'neg' : 'flat';
        const left = b.pct === null ? 0 : Math.min(pctX(0), pctX(b.pct));
        const w = b.pct === null ? 0 : Math.abs(pctX(b.pct) - pctX(0));
        return (
          <div
            key={b.code}
            role="listitem"
            className="ind-row"
            data-g={linked ? b.code : undefined}
            tabIndex={linked ? 0 : undefined}
          >
            <span className="ind-name">{b.name}</span>
            <span className="ind-track" aria-hidden="true">
              <span className="ind-band" style={{ left: `${pctX(-flatBand)}%`, width: `${pctX(flatBand) - pctX(-flatBand)}%` }} />
              <span className="ind-zero" style={{ left: `${pctX(0)}%` }} />
              {b.pct !== null && <span className={`ind-bar ${cls}`} style={{ left: `${left}%`, width: `${w}%` }} />}
            </span>
            <span className={`ind-val num ${cls}`}>
              {b.pct === null ? '—' : `${dir === 'flat' ? '→' : dir === 'up' ? '↗' : '↘'} ${formatSignedPct(b.pct)}`}
            </span>
            {sinceBase && (
              <span className="ind-base num" aria-label={`since Dec 2010: ${formatSignedPct(b.index === null ? null : b.index - 100)}`}>
                {formatSignedPct(b.index === null ? null : b.index - 100)}
              </span>
            )}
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
