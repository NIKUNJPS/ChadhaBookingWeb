import Image from "next/image";
import Link from "next/link";
import type { Facility, Landmark, RoomType, SiteImage, SiteSettings, StoreInfo } from "@/types";
import { images } from "@/content/images";
import { directionsHref, phoneHref, telHref } from "@/lib/placeholders";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow, Value } from "@/components/ui/Primitives";
import { Lotus, OrnamentDivider } from "@/components/ui/Motifs";

/* ------------------------------- Room card ------------------------------- */
export function RoomCard({ room, headingLevel = "h3" }: { room: RoomType; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const [main, ...rest] = room.images;
  return (
    <article className="room-card card" data-reveal>
      <div className="room-card-media">
        <Link href={`/rooms/${room.slug}`} className="img-frame img-zoom room-card-main" aria-label={`View ${room.name.en} details`}>
          <Image src={main.src} alt={main.alt} fill sizes="(max-width: 900px) 100vw, 55vw" placeholder="blur" style={{ objectFit: "cover" }} />
          <span className="room-card-badge">
            {room.count} Rooms <span lang="hi" className="hi">• {room.count} कमरे</span>
          </span>
        </Link>
        <div className="room-card-thumbs">
          {rest.slice(0, 2).map((img) => (
            <div key={img.alt} className="img-frame">
              <Image src={img.src} alt={img.alt} fill sizes="(max-width: 900px) 50vw, 27vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
          ))}
        </div>
      </div>
      <div className="room-card-body">
        <p className="room-card-kicker">
          Room category <span lang="hi" className="hi">• कक्ष श्रेणी</span>
        </p>
        <H className="room-card-title">
          {room.name.en}
          {room.name.hi ? (
            <span lang="hi" className="hi-display">
              {room.name.hi}
            </span>
          ) : null}
        </H>
        <p className="room-card-summary">{room.summary}</p>
        <ul className="chip-list" aria-label="Room features">
          {room.amenities.slice(0, 7).map((a) => (
            <li key={a.key} className="chip">
              <Icon name={a.icon} size={18} /> {a.label}
            </li>
          ))}
        </ul>
        <dl className="room-meta">
          <div>
            <dt>Guest capacity</dt>
            <dd>
              <Value v={room.capacity} />
            </dd>
          </div>
          <div>
            <dt>Bathroom</dt>
            <dd>
              <Value v={room.bathroom} />
            </dd>
          </div>
        </dl>
        <div className="btn-row">
          <Link href={`/book?room=${room.slug}`} className="btn btn-accent">
            Book this room
          </Link>
          <Link href={`/book?room=${room.slug}#stay-details`} className="btn btn-outline">
            Check room availability
          </Link>
        </div>
        <Link href={`/rooms/${room.slug}`} className="text-link room-card-more">
          View room details
        </Link>
      </div>
    </article>
  );
}

/* ---------------------------- Facilities grid ---------------------------- */
export function FacilitiesGrid({ items }: { items: Facility[] }) {
  return (
    <ul className="feature-grid" role="list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {items.map((f, i) => (
        <li key={f.key} data-reveal style={{ "--delay": `${(i % 4) * 0.08}s` } as React.CSSProperties}>
          <div className="feature card card-hover">
            <span className="feature-icon">
              <Icon name={f.icon} size={28} />
            </span>
            <h3>{f.title}</h3>
            {f.hi ? (
              <span lang="hi" className="hi">
                {f.hi}
              </span>
            ) : null}
            <p>{f.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------- Store categories ---------------------------- */
export function StoreCategories({ store }: { store: StoreInfo }) {
  return (
    <ul className="store-cats" role="list">
      {store.categories.map((c, i) => (
        <li key={c.key} className="store-cat" data-reveal style={{ "--delay": `${i * 0.08}s` } as React.CSSProperties}>
          <span className="store-cat-icon">
            <Icon name={c.icon} size={26} />
          </span>
          <span className="store-cat-title">{c.title}</span>
          <span lang="hi" className="hi store-cat-hi">
            {c.hi}
          </span>
          <span className="store-cat-desc">{c.description}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------ Map panel -------------------------------- */
export function MapPanel({ settings }: { settings: SiteSettings }) {
  if (settings.contact.mapEmbedUrl) {
    return (
      <div className="map-frame">
        <iframe
          src={settings.contact.mapEmbedUrl}
          title={`Map showing ${settings.contact.mapLabel}, ${settings.locality.en}, ${settings.city}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="map-label">
          <span className="map-label-pin" aria-hidden="true">
            <Icon name="pin" size={20} />
          </span>
          <div>
            <p className="map-label-name">{settings.contact.mapLabel}</p>
            <p className="map-label-sub">Ramkund, Panchavati, {settings.city}</p>
          </div>
          <a className="btn btn-accent btn-sm" href={directionsHref(settings)} target="_blank" rel="noopener noreferrer">
            Directions
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="map-frame map-placeholder">
      <div className="map-placeholder-grid" aria-hidden="true" />
      <div className="map-placeholder-inner">
        <span className="map-pin" aria-hidden="true">
          <Icon name="pin" size={34} />
        </span>
        <p className="map-placeholder-title">{settings.name.en}</p>
        <p className="map-placeholder-sub">
          {settings.locality.en}, {settings.city}
        </p>
        <p className="placeholder">Google Maps embed — add map link in site settings</p>
        <a className="btn btn-primary btn-sm" href={directionsHref(settings)} target="_blank" rel="noopener noreferrer">
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}

/* ---------------------------- Location block ----------------------------- */
export function LocationBlock({
  settings,
  landmarks,
  showLandmarks = true,
}: {
  settings: SiteSettings;
  landmarks: Landmark[];
  showLandmarks?: boolean;
}) {
  const { contact } = settings;
  return (
    <div className="location-grid">
      <div className="location-card card" data-reveal>
        <Eyebrow en="Find us" hi="हमारा पता" className="align-start" />
        <h3 className="location-title">
          {settings.name.en}
        </h3>
        <p lang="hi" className="hi location-title-hi">
          {settings.name.hi}
        </p>
        <ul className="contact-list">
          <li>
            <Icon name="pin" size={22} />
            <div>
              <span className="contact-label">Address</span>
              <span>
                {contact.address}
                {contact.plusCode ? <small className="plus-code">Plus code: {contact.plusCode}</small> : null}
              </span>
            </div>
          </li>
          <li>
            <Icon name="phone" size={22} />
            <div>
              <span className="contact-label">Phone</span>
              <a href={telHref(contact.phone)}>{contact.phone}</a>
              {contact.altPhone ? <a href={telHref(contact.altPhone)}>{contact.altPhone}</a> : null}
            </div>
          </li>
        </ul>
        <div className="btn-row">
          <a className="btn btn-accent" href={directionsHref(settings)} target="_blank" rel="noopener noreferrer">
            <Icon name="pin" size={18} /> Get Directions
          </a>
          <a className="btn btn-outline" href={phoneHref(contact)}>
            <Icon name="phone" size={18} /> Call Us
          </a>
        </div>
        {showLandmarks ? (
          <div className="landmarks">
            <p className="landmarks-title">Getting here <span lang="hi" className="hi">• कैसे पहुँचें</span></p>
            <ul>
              {landmarks.map((l, i) => (
                <li key={`${l.name}-${i}`}>
                  <span>
                    <Value v={l.name} />
                  </span>
                  <span className="landmark-distance">
                    <Value v={l.distance} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <div data-reveal style={{ "--delay": "0.12s" } as React.CSSProperties}>
        <MapPanel settings={settings} />
      </div>
    </div>
  );
}

/* ------------------------------ Booking CTA ------------------------------ */
export function BookingCta({ image = images.passage }: { image?: SiteImage }) {
  return (
    <section className="booking-cta parallax-frame" aria-labelledby="booking-cta-title">
      <div className="parallax-media" data-parallax="0.1">
        <Image src={image.src} alt="" fill sizes="100vw" style={{ objectFit: "cover" }} placeholder="blur" />
      </div>
      <div className="booking-cta-overlay" aria-hidden="true" />
      <div className="container booking-cta-inner" data-reveal>
        <Lotus size={70} className="booking-cta-lotus" />
        <Eyebrow en="Plan your stay" hi="अपना प्रवास निर्धारित करें" className="on-dark" />
        <h2 id="booking-cta-title" className="booking-cta-title">
          Stay close to Shri Krishna&apos;s darshan, in the calm of a traditional home.
        </h2>
        <OrnamentDivider />
        <p className="booking-cta-text">
          Send a booking request in under two minutes. You will receive a booking reference, and the Dharamshala will contact you to confirm.
        </p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <Link href="/book" className="btn btn-accent btn-lg">
            Book a Room
          </Link>
          <Link href="/rooms" className="btn btn-light btn-lg">
            View Rooms
          </Link>
        </div>
      </div>
    </section>
  );
}
