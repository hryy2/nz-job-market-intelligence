import type { ReactNode } from 'react';

// The small box beside every home section's lead: where the data comes from, what period
// it covers, and the one caveat a reader most needs for that section. Facts in it come
// from the data or from CLAUDE.md's rules, never written in as numbers.
export function SecInfo({ rows, children }: { rows: { label: string; value: ReactNode }[]; children?: ReactNode }) {
  return (
    <aside className="infobox">
      <dl className="infobox__rows">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="mono">{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      {children && <div className="infobox__key">{children}</div>}
    </aside>
  );
}
