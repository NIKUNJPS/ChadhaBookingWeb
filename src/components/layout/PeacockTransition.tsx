"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const FEATHER_SRC = "/images/morpankh.webp";

/**
 * मोरपंख transition — on every page change a group of real peacock feathers rises
 * gracefully from the bottom of the screen to the top, swaying gently, with a soft golden
 * glow, while the new page fades in beneath. Never blocks navigation; skipped on the first
 * page load and for visitors who prefer reduced motion.
 *
 * x = horizontal position (vw) · h = feather height (vh) · r = tilt · d = delay (s) · t = duration (s)
 * m = true → also shown on small screens (fewer feathers on phones)
 */
const FEATHERS = [
  { x: 12, h: 32, r: -8, d: 0.1, t: 1.6, m: true },
  { x: 31, h: 38, r: 6, d: 0.22, t: 1.7, m: false },
  { x: 50, h: 44, r: 0, d: 0.0, t: 1.75, m: true },
  { x: 69, h: 38, r: -6, d: 0.16, t: 1.7, m: false },
  { x: 88, h: 32, r: 8, d: 0.28, t: 1.6, m: true },
];

export function PeacockTransition() {
  const pathname = usePathname();
  const first = useRef(true);
  const [run, setRun] = useState(0);

  // Warm the image cache so the very first transition is instant.
  useEffect(() => {
    const img = new Image();
    img.src = FEATHER_SRC;
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRun((n) => n + 1);
  }, [pathname]);

  if (!run) return null;

  return (
    <div key={run} className="peacock-transition" aria-hidden="true">
      <div className="pt-wash" />
      {FEATHERS.map((f, i) => (
        <span
          key={i}
          className={`pt-feather ${f.m ? "" : "pt-desktop-only"}`}
          style={
            {
              "--x": `${f.x}vw`,
              "--h": `${f.h}vh`,
              "--r": `${f.r}deg`,
              "--d": `${f.d}s`,
              "--t": `${f.t}s`,
            } as React.CSSProperties
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FEATHER_SRC} alt="" decoding="async" draggable={false} />
        </span>
      ))}
      <div className="pt-sparkles">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
}
