import { useEffect, useRef } from 'react';
import { quarterLabel, type Meta } from '../data/api';
import { spaLinkClick } from '../spaLink';

export type RouteView = 'home' | 'analysis' | 'browse' | 'profile' | 'compare';

type HeaderProps = {
  meta: Meta;
  currentView: RouteView;
  activeOccupationCode: string | null;
  onNavigate: (hash: string) => void;
};

export function Header({ meta, currentView, activeOccupationCode, onNavigate }: HeaderProps) {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => spaLinkClick(onNavigate, hash)(e);
  const profileHash = activeOccupationCode ? `#/occupation/${activeOccupationCode}` : null;
  const asOf = meta.data_as_of.fact_occupation_annual_change?.quarter;

  // The bar wraps to two lines on narrow screens, so its height is measured, not assumed:
  // --bar-h is what the analysis page's sticky section strip sits under and what section
  // anchors clear.
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--bar-h', `${el.getBoundingClientRect().height}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header className="bar" ref={ref}>
      <div className="bar__inner">
        <a href="#/" className="bar__brand" onClick={(e) => handleNav(e, '#/')}>
          <span className="bar__dot" aria-hidden="true" />
          NZ Job Market Intelligence
        </a>

        <nav className="bar__nav" aria-label="Primary">
          <a
            href="#/"
            className={`tab ${currentView === 'home' ? 'on' : ''}`}
            aria-current={currentView === 'home' ? 'page' : undefined}
            onClick={(e) => handleNav(e, '#/')}
          >
            Home
          </a>
          {profileHash && (
            <a
              href={profileHash}
              className={`tab ${currentView === 'profile' ? 'on' : ''}`}
              aria-current={currentView === 'profile' ? 'page' : undefined}
              onClick={(e) => handleNav(e, profileHash)}
            >
              Career profile
            </a>
          )}
          <a
            href="#/analysis"
            className={`tab ${currentView === 'analysis' ? 'on' : ''}`}
            aria-current={currentView === 'analysis' ? 'page' : undefined}
            onClick={(e) => handleNav(e, '#/analysis')}
          >
            Analysis
          </a>
          <a
            href="#/browse"
            className={`tab ${currentView === 'browse' ? 'on' : ''}`}
            aria-current={currentView === 'browse' ? 'page' : undefined}
            onClick={(e) => handleNav(e, '#/browse')}
          >
            Browse all
          </a>
        </nav>

        <span className="bar__meta">MBIE data to {quarterLabel(asOf)} · MBIE &amp; Tahatū</span>
      </div>
    </header>
  );
}
