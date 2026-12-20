import { useState } from 'react';
import type { OccupationDetail } from '../data/api';

// How this occupation was matched to an ANZSCO group: always shown with the demand
// chart (DATA CONTRACT 1). Shows mapping.tier_label and the facts it is built from
// (method, index_agrees); mapping.reason is shown verbatim. confidence is not
// published and not shown (CLAUDE.md 界面显示规则).

const METHOD_TEXT: Record<OccupationDetail['mapping']['method'], string> = {
  deterministic: 'ABS ANZSCO title index lookup',
  manual: 'manual review',
  llm: 'language-model inference',
};

const STORE_KEY = 'nz-job-market-intelligence:mapping-notes';

function readNotes(): Record<string, { code: string; note: string; at: string }[]> {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function MappingPanel({ occupation }: { occupation: OccupationDetail }) {
  const m = occupation.mapping;
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(() => readNotes()[occupation.code]?.length ?? 0);

  const target = m.anzsco_code
    ? `ANZSCO ${m.anzsco_code} ${m.anzsco_title ?? ''}`
    : m.absent_code
      ? `ANZSCO ${m.absent_code} (a unit group MBIE does not publish)`
      : 'No ANZSCO group';

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() && !note.trim()) return;
    const all = readNotes();
    all[occupation.code] = [...(all[occupation.code] ?? []), { code: code.trim(), note: note.trim(), at: new Date().toISOString() }];
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
    setSaved(all[occupation.code].length);
    setCode('');
    setNote('');
    setOpen(false);
  };

  return (
    <div className={`mapping mapping--t${m.tier}`}>
      <div className="mapping__row">
        <span className="mapping__tier">{m.tier_label}</span>
        <span className="mapping__target">
          {occupation.title_en} → {target}
        </span>
      </div>
      <details className="mapping__why">
        <summary>How this match was made</summary>
        <dl>
          <dt>Method</dt>
          <dd>{METHOD_TEXT[m.method]}</dd>
          <dt>ABS title index</dt>
          <dd>{m.index_agrees ? 'independently gives the same group' : 'does not independently give this group'}</dd>
          <dt>Reason (as recorded)</dt>
          <dd className="mapping__reason">{m.reason}</dd>
        </dl>
        <p className="caption">
          Tahatū publishes no ANZSCO codes. This site made these matches (index lookup, a language
          model, and manual review of some rows); they are not an official concordance.
        </p>
        <button type="button" className="lnk" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Think the group is wrong? Note a correction'}
        </button>
        {open && (
          <form className="fix-drawer" onSubmit={save}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <label htmlFor={`fix-code-${occupation.code}`} className="sr-only">
                Suggested ANZSCO code
              </label>
              <input
                id={`fix-code-${occupation.code}`}
                className="input"
                style={{ flex: '1 1 160px', maxWidth: '220px' }}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ANZSCO code, e.g. 1413"
              />
              <label htmlFor={`fix-note-${occupation.code}`} className="sr-only">
                Why
              </label>
              <input
                id={`fix-note-${occupation.code}`}
                className="input"
                style={{ flex: '2 1 240px' }}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why (optional)"
              />
              <button type="submit" className="btn" style={{ height: '42px', padding: '0 18px', fontSize: '14px' }}>
                Save note
              </button>
            </div>
            <p className="caption" style={{ marginTop: '8px' }}>
              Saved in this browser only. It does not change the published mapping.
            </p>
          </form>
        )}
        {saved > 0 && (
          <p role="status" className="caption" style={{ color: 'var(--fern)' }}>
            {saved} correction note{saved > 1 ? 's' : ''} saved in this browser for this occupation.
          </p>
        )}
      </details>
    </div>
  );
}

// Read-only version for the profile's side column: the same facts (tier label, method,
// index agreement, reason verbatim), without the correction form.
export function MappingSummary({ occupation }: { occupation: OccupationDetail }) {
  const m = occupation.mapping;
  const target = m.anzsco_code
    ? `ANZSCO ${m.anzsco_code} ${m.anzsco_title ?? ''}`
    : m.absent_code
      ? `ANZSCO ${m.absent_code} (not published by MBIE)`
      : 'No ANZSCO group';
  return (
    <div className={`mapping mapping--t${m.tier} mapping--aside`}>
      <span className="mapping__tier">{m.tier_label}</span>
      <p className="aside-v" style={{ marginTop: '6px' }}>{target}</p>
      <p className="aside-more">
        {METHOD_TEXT[m.method]}; ABS title index{' '}
        {m.index_agrees ? 'gives the same group' : 'does not independently give this group'}.
      </p>
      <details className="mapping__why">
        <summary>Reason, as recorded</summary>
        <p className="mapping__reason" style={{ margin: '8px 0 0' }}>{m.reason}</p>
      </details>
    </div>
  );
}
