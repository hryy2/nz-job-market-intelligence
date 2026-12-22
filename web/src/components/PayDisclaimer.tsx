import type { PayDisclaimer as Disclaimer } from '../data/api';

// Tahatū's pay note, verbatim (build_data.py PAY_DISCLAIMER, meta.pay_disclaimer).
// Shown next to every place that shows Tahatū pay figures (CLAUDE.md 硬约束三):
// never paraphrased, never only in the footer. `compact` is the same words, smaller.
//
// The blockquote holds Tahatū's words and nothing else: their text ends at "...what employers
// can pay." Our note of where it comes from and when we checked it is a sibling <cite> after
// the quote, so it cannot be read as part of what they said.
export function PayDisclaimer({ d, compact = false }: { d: Disclaimer; compact?: boolean }) {
  const [url, ...rest] = d.source.split(' ');
  // "https://tahatu.govt.nz/our-data (Pay data)" -> link text "Pay data"
  const label = rest.join(' ').replace(/^\(|\)$/g, '') || url;
  return (
    <div className={`pay-note${compact ? ' pay-note--compact' : ''}`}>
      <blockquote className={`pay-disclaimer${compact ? ' pay-disclaimer--compact' : ''}`}>{d.text}</blockquote>
      <cite className="pay-cite">
        Tahatū,{' '}
        <a className="lnk" href={url} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
        , checked {d.checked}
      </cite>
    </div>
  );
}
