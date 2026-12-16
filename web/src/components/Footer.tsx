import { DATASET_META } from '../data/mockData';

export function Footer() {
  return (
    <footer className="site-footer bleed">
      <div className="page">
        <div className="footer-grid">
          <p className="footer-col">
            <strong style={{ color: 'var(--ink-2)' }}>Demand:</strong> {DATASET_META.sources.demand}{' '}
            Each series is an index rebased to 100 at Dec 2010, so levels cannot be compared between
            series.
          </p>
          <p className="footer-col">
            <strong style={{ color: 'var(--ink-2)' }}>Careers:</strong> {DATASET_META.sources.careers}{' '}
            Pay figures cannot be used for salary negotiation or visa applications.
          </p>
          <p className="footer-col footer-col--meta">
            <span>{DATASET_META.data_to_label}</span>
            <br />
            <a href="/mahi-tirohanga.html" download="mahi-tirohanga.html" className="lnk">
              Download HTML
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
