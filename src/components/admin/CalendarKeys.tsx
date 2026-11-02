"use client";

import { useRef } from "react";

/**
 * Keyboard support for the month grid: arrow keys move between days, Home/End to the start/end
 * of the week, PageUp/PageDown change month. Only one day link is in the tab order (roving
 * tabindex), so Tab moves past the grid in one step.
 */
export function CalendarKeys({ children, prevHref, nextHref }: { children: React.ReactNode; prevHref: string; nextHref: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const links = [...(ref.current?.querySelectorAll<HTMLAnchorElement>("a[data-date]") ?? [])];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -(i % 7), End: 6 - (i % 7) };
    if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      window.location.assign(e.key === "PageUp" ? prevHref : nextHref);
      return;
    }
    if (!(e.key in moves)) return;
    e.preventDefault();
    const target = links[Math.min(links.length - 1, Math.max(0, i + moves[e.key]!))];
    if (!target) return;
    links.forEach((l) => (l.tabIndex = l === target ? 0 : -1));
    target.focus();
  };

  return (
    <div ref={ref} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
}
