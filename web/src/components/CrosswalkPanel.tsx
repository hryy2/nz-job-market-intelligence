import { useState } from 'react';
import type { CorrectionSuggestion, Crosswalk } from '../types/careers';

type CrosswalkPanelProps = {
  crosswalk: Crosswalk;
  suggestions: CorrectionSuggestion[];
  onSubmitSuggestion: (suggestedAnzsco: string, note: string) => void;
};

const CONFIDENCE_LABELS: Record<Crosswalk['confidence'], string> = {
  high: 'High confidence',
  medium: 'Medium confidence',
  low: 'Low confidence',
};

export function CrosswalkPanel({
  crosswalk,
  suggestions,
  onSubmitSuggestion,
}: CrosswalkPanelProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [suggestedAnzsco, setSuggestedAnzsco] = useState(
    crosswalk.anzsco_code || crosswalk.absent_code || ''
  );
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestedAnzsco.trim() && !note.trim()) {
      setError('Enter a suggested 4-digit ANZSCO code or brief rationale.');
      return;
    }
    setError('');
    onSubmitSuggestion(suggestedAnzsco.trim(), note.trim());
    setNote('');
    setDrawerOpen(false);
  };

  return (
    <div style={{ marginTop: '20px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '10px 12px',
          fontSize: '14px',
          color: 'var(--ink-2)',
        }}
      >
        <span
          className="mono"
          style={{
            padding: '4px 10px',
            background: 'var(--fern-tint)',
            color: 'var(--fern)',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          Inferred match
        </span>
        <span>
          {crosswalk.anzsco_code
            ? `Mapped to ANZSCO ${crosswalk.anzsco_code} · ${crosswalk.anzsco_title}`
            : crosswalk.absent_code
              ? `Unmapped unit code (closest reference: ANZSCO ${crosswalk.absent_code})`
              : 'No ANZSCO unit code assigned'}
        </span>
        <span className="mono" style={{ fontSize: '13px', color: 'var(--ink-4)' }}>
          {CONFIDENCE_LABELS[crosswalk.confidence]} ·{' '}
          {crosswalk.reviewed === 'true' ? 'reviewed=true' : 'reviewed=false'}
        </span>
        <button
          type="button"
          className="lnk"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          {drawerOpen ? 'Close correction' : 'Wrong group? Suggest a correction'}
        </button>
      </div>

      <p className="prose-limit" style={{ margin: '10px 0 0', fontSize: '14px', color: 'var(--ink-3)' }}>
        {crosswalk.reason}
      </p>

      {drawerOpen && (
        <form className="fix-drawer" onSubmit={handleSave}>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--navy)' }}>
            Suggest an ANZSCO 4-digit correction (sets{' '}
            <code className="mono" style={{ background: '#fff', padding: '1px 5px' }}>
              reviewed=true
            </code>
            )
          </div>
          <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <label htmlFor={`fix-code-${crosswalk.occupation_code}`} className="sr-only">
              Suggested ANZSCO code
            </label>
            <input
              id={`fix-code-${crosswalk.occupation_code}`}
              type="text"
              className="input"
              style={{ flex: '1 1 200px', maxWidth: '280px' }}
              value={suggestedAnzsco}
              onChange={(e) => setSuggestedAnzsco(e.target.value)}
              placeholder="e.g. ANZSCO 1413"
            />
            <label htmlFor={`fix-note-${crosswalk.occupation_code}`} className="sr-only">
              Correction rationale
            </label>
            <input
              id={`fix-note-${crosswalk.occupation_code}`}
              type="text"
              className="input"
              style={{ flex: '2 1 240px' }}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Reason for change (optional)"
            />
            <button
              type="submit"
              className="btn"
              style={{ height: '42px', padding: '0 18px', fontSize: '14px' }}
            >
              Save review
            </button>
          </div>
          {error && (
            <p role="alert" style={{ margin: '8px 0 0', fontSize: '13px', color: 'var(--terra)' }}>
              {error}
            </p>
          )}
        </form>
      )}

      {suggestions.length > 0 && (
        <div
          role="status"
          style={{
            marginTop: '10px',
            fontSize: '13px',
            color: 'var(--fern)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          Saved locally ({suggestions.length}): suggested{' '}
          {suggestions[suggestions.length - 1].suggested_anzsco || 'review note'} · marked{' '}
          <code>reviewed=true</code>.
        </div>
      )}
    </div>
  );
}
