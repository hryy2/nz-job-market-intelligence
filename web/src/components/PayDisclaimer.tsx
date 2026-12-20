import type { PayDisclaimer as Disclaimer } from '../data/api';

// Tahatū's pay note, verbatim (build_data.py PAY_DISCLAIMER, meta.pay_disclaimer).
// Shown next to every place that shows Tahatū pay figures (CLAUDE.md 硬约束三):
// never paraphrased, never only in the footer. `compact` is the same words, smaller.
export function PayDisclaimer({ d, compact = false }: { d: Disclaimer; compact?: boolean }) {
  return (
    <blockquote className={`pay-disclaimer${compact ? ' pay-disclaimer--compact' : ''}`}>
      {d.text}
      <cite>
        Tahatū,{' '}
        <a className="lnk" href={d.source.split(' ')[0]} target="_blank" rel="noopener noreferrer">
          {d.source}
        </a>
        , checked {d.checked}
      </cite>
    </blockquote>
  );
}
