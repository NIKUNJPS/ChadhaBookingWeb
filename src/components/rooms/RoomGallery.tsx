"use client";

import Image from "next/image";
import { useState } from "react";
import type { SiteImage } from "@/types";
import { Lightbox } from "@/components/gallery/Lightbox";

export function RoomGallery({ images, roomName }: { images: SiteImage[]; roomName: string }) {
  const [current, setCurrent] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const img = images[current];

  return (
    <div className="room-gallery">
      <button
        type="button"
        className="room-gallery-main img-frame"
        onClick={() => setViewer(current)}
        aria-label={`View ${roomName} photograph ${current + 1} of ${images.length} fullscreen`}
      >
        <Image
          key={current}
          src={img.src}
          alt={img.alt}
          fill
          priority={current === 0}
          sizes="(max-width: 1024px) 100vw, 62vw"
          placeholder={typeof img.src === "string" ? "empty" : "blur"}
          className="room-gallery-img"
          style={{ objectFit: "cover" }}
        />
        <span className="room-gallery-expand" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          View fullscreen
        </span>
      </button>
      <ul className="room-gallery-thumbs" aria-label="Room photographs">
        {images.map((t, i) => (
          <li key={t.alt}>
            <button
              type="button"
              className="img-frame"
              aria-pressed={i === current}
              aria-label={`Show photograph ${i + 1}: ${t.alt}`}
              onClick={() => setCurrent(i)}
            >
              <Image src={t.src} alt="" fill sizes="160px" style={{ objectFit: "cover" }} />
            </button>
          </li>
        ))}
      </ul>
      {viewer !== null ? <Lightbox items={images} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} /> : null}
    </div>
  );
}
