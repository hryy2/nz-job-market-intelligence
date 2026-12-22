import { useRef, type ReactNode } from 'react';

// Section 03–04: hovering or focusing one group's row (bars) or cell (small charts) lights up
// every element with the same data-g and fades the rest. Done by toggling classes on the DOM
// (is-linking on this wrapper, is-hl on the matches); no React state. The fading is in CSS
// and only applies when the two charts sit side by side (wider than 960 px).
export function LinkedGroups({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const show = (code: string | null) => {
    const root = ref.current;
    if (!root) return;
    root.classList.toggle('is-linking', code !== null);
    root.querySelectorAll<HTMLElement>('[data-g]').forEach((el) => el.classList.toggle('is-hl', el.dataset.g === code));
  };
  const codeAt = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-g]')?.dataset.g ?? null : null);
  return (
    <div
      ref={ref}
      className={className}
      onPointerOver={(e) => show(codeAt(e.target))}
      onPointerLeave={() => show(null)}
      onFocus={(e) => show(codeAt(e.target))}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) show(null);
      }}
    >
      {children}
    </div>
  );
}
