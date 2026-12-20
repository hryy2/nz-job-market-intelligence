import type { MouseEvent } from 'react';

/**
 * Click handler for an in-app `<a href="#/...">`.
 *
 * Only a plain primary click is taken over (so App's navigate() can reset
 * state and scroll). Ctrl/Cmd/Shift/Alt clicks and middle clicks fall through
 * to the browser, so "open in new tab" works like on any other link.
 */
export function spaLinkClick(onNavigate: (hash: string) => void, hash: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(hash);
  };
}
