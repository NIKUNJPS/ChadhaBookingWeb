"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { GalleryCategory, GalleryItem } from "@/types";
import { Lightbox } from "./Lightbox";

export function GalleryGrid({
  items,
  categories,
  showFilters = true,
  limit,
}: {
  items: GalleryItem[];
  categories: { key: GalleryCategory; label: string; hi: string }[];
  showFilters?: boolean;
  limit?: number;
}) {
  const [active, setActive] = useState<GalleryCategory | "all">("all");
  const [open, setOpen] = useState<number | null>(null);

  const visible = useMemo(() => {
    const list = active === "all" ? items : items.filter((i) => i.categories.includes(active));
    return limit ? list.slice(0, limit) : list;
  }, [items, active, limit]);

  return (
    <div className="gallery">
      {showFilters ? (
        <div className="gallery-filters" role="toolbar" aria-label="Filter photographs by category">
          <button type="button" aria-pressed={active === "all"} onClick={() => setActive("all")}>
            All <span className="count">{items.length}</span>
          </button>
          {categories.map((c) => {
            const count = items.filter((i) => i.categories.includes(c.key)).length;
            if (!count) return null;
            return (
              <button key={c.key} type="button" aria-pressed={active === c.key} onClick={() => setActive(c.key)}>
                {c.label}
                <span lang="hi" className="hi">{c.hi}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} photographs
      </p>

      <ul className="masonry" key={active}>
        {visible.map((item, i) => (
          <li key={item.id} className="masonry-item" style={{ animationDelay: `${Math.min(i, 10) * 60}ms` }}>
            <button type="button" className="masonry-btn" onClick={() => setOpen(i)} aria-label={`Open photograph: ${item.title}`}>
              <Image
                src={item.src}
                alt={item.alt}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                placeholder={typeof item.src === "string" ? "empty" : "blur"}
                style={{ width: "100%", height: "auto" }}
              />
              <span className="masonry-caption" aria-hidden="true">
                <span>{item.title}</span>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null ? (
        <Lightbox items={visible} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </div>
  );
}
