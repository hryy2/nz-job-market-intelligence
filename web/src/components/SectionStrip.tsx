import { useEffect, useRef, useState } from 'react';

// The analysis page's sticky row of section links, under the dark masthead (CSS .secstrip).
// Click jumps to the section; the section being read is underlined. Each link's href is the
// section's own route (#/analysis/<id>), so it can be copied or opened in a new tab; a plain
// click updates the address without a hashchange (which would scroll to the top first) and
// scrolls there itself. Sections clear both sticky bars by their scroll-margin-top.

export type StripItem = { id: string; label: string };

export function SectionStrip({ items }: { items: StripItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  // A clicked section stays current until the reader scrolls by hand: the last sections
  // cannot reach the top (the page ends), so the reading line alone would name another.
  const pinned = useRef<string | null>(null);

  // Current section: the last one whose top is above a reading line 35% of the way down
  // the space under the bars. At the very bottom of the page, the last section.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const nav = navRef.current;
      if (!nav) return;
      if (pinned.current) {
        setActive(pinned.current);
        return;
      }
      const top = nav.getBoundingClientRect().bottom;
      const line = top + (window.innerHeight - top) * 0.35;
      let current: string | null = null;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) current = it.id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && current) current = items[items.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const unpin = () => {
      if (!pinned.current) return;
      pinned.current = null;
      onScroll();
    };
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) unpin();
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', unpin, { passive: true });
    window.addEventListener('touchmove', unpin, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', unpin);
      window.removeEventListener('touchmove', unpin);
      window.removeEventListener('keydown', onKey);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  // Keep the current link in view when the strip scrolls sideways (narrow screens),
  // scrolling only the strip, never the page.
  useEffect(() => {
    const nav = navRef.current;
    const link = active ? nav?.querySelector<HTMLElement>(`[data-id="${active}"]`) : null;
    if (!nav || !link) return;
    const l = link.offsetLeft;
    const r = l + link.offsetWidth;
    if (l < nav.scrollLeft || r > nav.scrollLeft + nav.clientWidth) {
      nav.scrollTo({ left: l - 16 });
    }
  }, [active]);

  const go = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    history.replaceState(null, '', `#/analysis/${id}`);
    pinned.current = id;
    setActive(id);
    el.scrollIntoView({ block: 'start' });
  };

  return (
    <nav className="secstrip bleed" aria-label="Analysis sections" ref={navRef}>
      <div className="page secstrip__inner">
        {items.map((it) => (
          <a
            key={it.id}
            href={`#/analysis/${it.id}`}
            data-id={it.id}
            className={`secstrip__link mono${active === it.id ? ' is-active' : ''}`}
            aria-current={active === it.id ? 'location' : undefined}
            onClick={go(it.id)}
          >
            {it.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
