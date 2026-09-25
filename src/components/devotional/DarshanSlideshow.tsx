"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SiteImage } from "@/types";
import { Lightbox } from "@/components/gallery/Lightbox";

export interface DarshanSlide extends SiteImage {
  title: string;
  hi: string;
}

const INTERVAL = 6500;

/**
 * शृंगार दर्शन — a slow, cinematic crossfade through the darshan photographs.
 * Each slide drifts gently (Ken Burns) while the next one dissolves in.
 * Autoplay pauses on hover/focus, can be paused by the visitor, and is off for reduced motion.
 */
export function DarshanSlideshow({ slides }: { slides: DarshanSlide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const touch = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  // Only advance while the slideshow is on screen.
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || hovered || !visible || viewer !== null) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, playing, hovered, visible, viewer, go]);

  const active = playing && !hovered && visible && viewer === null;
  const slide = slides[index];

  return (
    <div
      ref={rootRef}
      className="darshan"
      role="region"
      aria-roledescription="carousel"
      aria-label="Shringar darshan of Shree Gopal Krishna"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div
        className="darshan-stage"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        {slides.map((s, i) => (
          <button
            key={s.alt}
            type="button"
            className={`darshan-slide ${i === index ? "is-active" : ""}`}
            aria-hidden={i !== index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setViewer(i)}
            aria-label={`View fullscreen: ${s.title}`}
          >
            {/* Blurred fill so portrait photos sit beautifully in a wide frame */}
            <Image src={s.src} alt="" fill sizes="10vw" quality={60} className="darshan-bg" style={{ objectFit: "cover" }} />
            <Image
              src={s.src}
              alt={s.alt}
              fill
              sizes="(max-width: 900px) 100vw, 60vw"
              quality={85}
              priority={i === 0}
              className="darshan-img"
              style={{ objectFit: "contain" }}
            />
          </button>
        ))}
        <div className="darshan-vignette" aria-hidden="true" />
        <div className="darshan-caption" aria-live="polite">
          <span lang="hi" className="hi-display">
            {slide.hi}
          </span>
          <span className="darshan-caption-en">{slide.title}</span>
        </div>
        <div className="darshan-progress" aria-hidden="true">
          <span key={`${index}-${active}`} className={active ? "is-running" : ""} style={{ animationDuration: `${INTERVAL}ms` }} />
        </div>
      </div>

      <div className="darshan-controls">
        <button type="button" className="darshan-btn" onClick={() => go(index - 1)} aria-label="Previous darshan">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="m15 5-7 7 7 7" />
          </svg>
        </button>
        <ul className="darshan-thumbs" aria-label="Choose darshan">
          {slides.map((s, i) => (
            <li key={s.alt}>
              <button
                type="button"
                aria-current={i === index ? "true" : undefined}
                aria-label={`Show ${s.title}`}
                onClick={() => go(i)}
              >
                <Image src={s.src} alt="" fill sizes="80px" quality={60} style={{ objectFit: "cover" }} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="darshan-btn" onClick={() => go(index + 1)} aria-label="Next darshan">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="m9 5 7 7-7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="darshan-btn darshan-play"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M7 5v14l12-7z" />
            </svg>
          )}
        </button>
      </div>

      {viewer !== null ? (
        <Lightbox items={slides} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} />
      ) : null}
    </div>
  );
}
