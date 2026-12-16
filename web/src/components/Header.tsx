import { DATASET_META } from '../data/mockData';

export type RouteView = 'home' | 'browse' | 'match' | 'profile';

type HeaderProps = {
  currentView: RouteView;
  activeOccupationCode: string;
  onNavigate: (hash: string) => void;
};

export function Header({ currentView, activeOccupationCode, onNavigate }: HeaderProps) {
  const profileHash = `#/occupation/${activeOccupationCode || 'T00048'}`;

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    onNavigate(hash);
  };

  return (
    <header className="bar">
      <div className="bar__inner">
        <a href="#/" className="bar__brand" onClick={(e) => handleNav(e, '#/')}>
          Mahi Tirohanga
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
          <a
            href={profileHash}
            className={`tab ${currentView === 'profile' ? 'on' : ''}`}
            aria-current={currentView === 'profile' ? 'page' : undefined}
            onClick={(e) => handleNav(e, profileHash)}
          >
            Career profile
          </a>
          <a
            href="#/browse"
            className={`tab ${currentView === 'browse' ? 'on' : ''}`}
            aria-current={currentView === 'browse' ? 'page' : undefined}
            onClick={(e) => handleNav(e, '#/browse')}
          >
            Browse all
          </a>
          <a
            href="#/match"
            className={`tab ${currentView === 'match' ? 'on' : ''}`}
            aria-current={currentView === 'match' ? 'page' : undefined}
            onClick={(e) => handleNav(e, '#/match')}
          >
            Match my skills
          </a>
        </nav>

        <span className="bar__meta">{DATASET_META.data_to_label} · MBIE &amp; Tahatū</span>
      </div>
    </header>
  );
}
