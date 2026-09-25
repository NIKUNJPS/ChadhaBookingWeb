import Image from "next/image";
import Link from "next/link";
import type { SiteImage } from "@/types";
import type { NearbyPlace, SacredEvent, Shloka } from "@/content/devotional";
import { Icon } from "@/components/ui/Icon";
import { BellRow, Lotus } from "@/components/ui/Motifs";
import { Eyebrow, Particles } from "@/components/ui/Primitives";

/* ------------------------------ श्लोक -------------------------------- */
export function ShlokaBlock({
  shloka,
  tone = "light",
  showMeaning = true,
  className,
}: {
  shloka: Shloka;
  tone?: "light" | "dark";
  showMeaning?: boolean;
  className?: string;
}) {
  return (
    <figure className={`shloka shloka-${tone} ${className ?? ""}`} data-reveal>
      <Lotus size={44} className="shloka-lotus" />
      <blockquote lang="sa" className="shloka-text">
        {shloka.lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </blockquote>
      <figcaption>
        <span className="shloka-source" lang="hi">
          — {shloka.source}
        </span>
        {showMeaning ? (
          <>
            <span className="shloka-meaning-hi" lang="hi">
              {shloka.meaningHi}
            </span>
            <span className="shloka-meaning-en">{shloka.meaningEn}</span>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}

/* --------------------------- Mandir hero ------------------------------ */
/**
 * "पट दर्शन" — a lit sanctum arch holds the Lord; its carved doors swing open slowly on load.
 * Pure CSS. With reduced motion the doors are simply shown open.
 */
export function MandirHero({ image, children }: { image: SiteImage; children: React.ReactNode }) {
  return (
    <section className="mandir-hero" data-hero aria-labelledby="mandir-hero-title">
      <div className="mandir-hero-bg" aria-hidden="true">
        <Image src={image.src} alt="" fill priority sizes="30vw" quality={50} style={{ objectFit: "cover" }} />
      </div>
      <div className="mandir-hero-overlay" aria-hidden="true" />
      <Particles count={18} />
      <div className="container mandir-hero-grid">
        <div className="mandir-hero-content">{children}</div>
        <div className="sanctum">
          <div className="sanctum-toran" aria-hidden="true">
            <BellRow />
          </div>
          <div className="sanctum-frame">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              quality={85}
              sizes="(max-width: 900px) 80vw, 34vw"
              placeholder="blur"
              className="sanctum-img"
              style={{ objectFit: "cover", objectPosition: "50% 22%" }}
            />
            <div className="sanctum-light" aria-hidden="true" />
            <div className="sanctum-doors" aria-hidden="true">
              <span className="sanctum-door is-left" />
              <span className="sanctum-door is-right" />
            </div>
          </div>
          <div className="sanctum-step" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Sacred gatherings -------------------------- */
export function SacredEventsGrid({ events, compact = false }: { events: SacredEvent[]; compact?: boolean }) {
  const list = compact ? events.slice(0, 4) : events;
  return (
    <ul className={`events-grid ${compact ? "is-compact" : ""}`} role="list">
      {list.map((e, i) => (
        <li key={e.key} className="event-card" data-reveal style={{ "--delay": `${(i % 4) * 0.08}s` } as React.CSSProperties}>
          <span className="event-num" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="event-icon">
            <Icon name={e.icon} size={26} />
          </span>
          <h3 lang="hi" className="hi-display event-hi">
            {e.hi}
          </h3>
          <p className="event-title">{e.title}</p>
          <p className="event-desc">{e.description}</p>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------- Nearby tirth ----------------------------- */
const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export function NearbyPlaces({ places, variant = "cards" }: { places: NearbyPlace[]; variant?: "cards" | "list" }) {
  if (variant === "list") {
    return (
      <ul className="yatra-list" role="list">
        {places.map((p, i) => (
          <li key={p.name} data-reveal style={{ "--delay": `${i * 0.08}s` } as React.CSSProperties}>
            <div>
              <p className="yatra-name">
                {p.name} <span lang="hi" className="hi">{p.hi}</span>
              </p>
              <p className="yatra-desc">{p.description}</p>
            </div>
            <div className="yatra-meta">
              <span className="tirth-distance">{p.distance}</span>
              <a href={mapsUrl(p.query)} target="_blank" rel="noopener noreferrer" className="tirth-map" aria-label={`Open ${p.name} in Google Maps`}>
                <Icon name="pin" size={16} /> Map
              </a>
            </div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="tirth-grid" role="list">
      {places.map((p, i) => (
        <li key={p.name} className="tirth-card" data-reveal style={{ "--delay": `${(i % 4) * 0.08}s` } as React.CSSProperties}>
          <span className="tirth-arch" aria-hidden="true">
            <Icon name="temple" size={24} />
          </span>
          <h3 className="tirth-hi hi-display" lang="hi">
            {p.hi}
          </h3>
          <p className="tirth-name">{p.name}</p>
          <p className="tirth-desc">{p.description}</p>
          <div className="tirth-foot">
            <span className="tirth-distance">{p.distance}</span>
            <a href={mapsUrl(p.query)} target="_blank" rel="noopener noreferrer" className="tirth-map" aria-label={`Open ${p.name} in Google Maps`}>
              <Icon name="pin" size={16} /> Map
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Compact band linking to the religious events page. */
export function EventsInvite({ image }: { image: SiteImage }) {
  return (
    <div className="events-invite" data-reveal>
      <div className="img-frame events-invite-img">
        <Image src={image.src} alt={image.alt} fill sizes="(max-width: 900px) 100vw, 40vw" placeholder="blur" style={{ objectFit: "cover" }} />
      </div>
      <div className="events-invite-body">
        <Eyebrow en="Sacred Gatherings" hi="धार्मिक आयोजन" className="align-start" />
        <h3 className="events-invite-title">
          Host a <em>Bhagwat Saptah</em>, katha or satsang in the presence of Shree Gopal Krishna
        </h3>
        <p>
          The premises welcome Shrimad Bhagwat Katha Saptah, Ram Katha, Gita Path, Bhajan Sandhya, Satyanarayan Katha and other religious programmes — with rooms for visiting families under the same roof.
        </p>
        <div className="btn-row">
          <Link href="/religious-events" className="btn btn-accent">
            Plan a religious event
          </Link>
          <Link href="/religious-events#enquiry" className="text-link">
            Send an enquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
