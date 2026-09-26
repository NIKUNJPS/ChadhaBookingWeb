import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRoomType, getRoomTypes, getSiteSettings } from "@/lib/cms";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/seo";
import { telHref } from "@/lib/placeholders";
import { Icon } from "@/components/ui/Icon";
import { Breadcrumbs, Eyebrow, JsonLd, Value } from "@/components/ui/Primitives";
import { OrnamentDivider } from "@/components/ui/Motifs";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { RoomGallery } from "@/components/rooms/RoomGallery";
import { BookingCta } from "@/components/sections/Sections";

/** One template for every room category — add a category in src/content/rooms.ts and its page exists. */
export async function generateStaticParams() {
  return (await getRoomTypes()).map((r) => ({ slug: r.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const room = await getRoomType((await params).slug);
  if (!room) return {};
  return pageMetadata({
    title: `${room.name.en} — Rooms`,
    description: `${room.name.en} at Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik. ${room.summary} Check-out 10:00 AM.`,
    path: `/rooms/${room.slug}`,
    image: room.images[0],
  });
}

export default async function RoomDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [room, settings, all] = await Promise.all([getRoomType(slug), getSiteSettings(), getRoomTypes()]);
  if (!room) notFound();
  const others = all.filter((r) => r.slug !== room.slug);

  const hotelRoomLd = {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: room.name.en,
    description: room.summary,
    url: absoluteUrl(`/rooms/${room.slug}`),
    image: room.images.map((i) => absoluteUrl(typeof i.src === "string" ? i.src : i.src.src)),
    amenityFeature: room.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a.label, value: true })),
    containedInPlace: { "@id": `${absoluteUrl("/")}#lodging` },
  };

  return (
    <div className="page-plain room-detail">
      <div className="container">
        <Breadcrumbs
          items={[
            { name: "Rooms", path: "/rooms" },
            { name: room.name.en, path: `/rooms/${room.slug}` },
          ]}
        />
        <header className="room-detail-head">
          <Eyebrow en="Room category" hi="कक्ष श्रेणी" className="align-start" />
          <h1 className="room-detail-title">
            {room.name.en}
            {room.name.hi ? (
              <span lang="hi" className="hi-display">
                {room.name.hi}
              </span>
            ) : null}
          </h1>
          <p className="lead">{room.summary}</p>
        </header>

        <div className="room-detail-grid">
          <div className="room-detail-main">
            <RoomGallery images={room.images} roomName={room.name.en} />

            <section aria-labelledby="about-room" className="room-section">
              <h2 id="about-room" className="room-section-title">About this room</h2>
              <OrnamentDivider className="is-left" />
              <div className="prose">
                {room.description.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </section>

            <section aria-labelledby="amenities" className="room-section">
              <h2 id="amenities" className="room-section-title">
                Amenities <span lang="hi" className="hi">सुविधाएँ</span>
              </h2>
              <OrnamentDivider className="is-left" />
              <ul className="amenity-grid">
                {room.amenities.map((a) => (
                  <li key={a.key}>
                    <span className="amenity-icon">
                      <Icon name={a.icon} size={24} />
                    </span>
                    <span>
                      {a.label}
                      {a.hi ? (
                        <span lang="hi" className="hi">
                          {a.hi}
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="room-facts" className="room-section">
              <h2 id="room-facts" className="room-section-title">Room information</h2>
              <OrnamentDivider className="is-left" />
              <dl className="facts">
                <div>
                  <dt>
                    <Icon name="users" size={20} /> Guest capacity
                  </dt>
                  <dd>
                    <Value v={room.capacity} />
                  </dd>
                </div>
                <div>
                  <dt>
                    <Icon name="bath" size={20} /> Bathroom
                  </dt>
                  <dd>
                    <Value v={room.bathroom} />
                  </dd>
                </div>
                {room.count ? (
                  <div>
                    <dt>
                      <Icon name="bed" size={20} /> Rooms of this type
                    </dt>
                    <dd>{room.count}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>
                    <Icon name="shield" size={20} /> ID proof
                  </dt>
                  <dd>Two national ID proofs required at check-in</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="calendar" size={20} /> Availability
                  </dt>
                  <dd>Confirmed by the Dharamshala on request</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="clock" size={20} /> Check-out time
                  </dt>
                  <dd>
                    <strong>{settings.timings.checkOut}</strong>
                  </dd>
                </div>
                {settings.timings.checkIn ? (
                  <div>
                    <dt>
                      <Icon name="clock" size={20} /> Check-in time
                    </dt>
                    <dd>{settings.timings.checkIn}</dd>
                  </div>
                ) : null}
              </dl>
            </section>
          </div>

          <aside className="room-detail-aside" aria-label="Book this room">
            <div className="booking-panel card">
              <p className="booking-panel-kicker">Reservations</p>
              <p className="booking-panel-price">
                <a href={telHref(settings.contact.phone)}>{settings.contact.phone}</a>
              </p>
              <p className="booking-panel-avail">
                <span className="dot" aria-hidden="true" /> Availability confirmed on request
              </p>
              <Link href={`/book?room=${room.slug}`} className="btn btn-accent btn-block btn-lg">
                Book this room
              </Link>
              <Link href={`/book?room=${room.slug}#stay-details`} className="btn btn-outline btn-block">
                Check room availability
              </Link>
              <p className="booking-panel-note">No online payment · Booking reference issued instantly</p>
            </div>
            <GuestNotice timings={settings.timings} variant="compact" />
          </aside>
        </div>

        {others.length ? (
          <section className="room-section" aria-labelledby="other-rooms">
            <h2 id="other-rooms" className="room-section-title">Other room categories</h2>
            <ul className="chip-list">
              {others.map((r) => (
                <li key={r.slug}>
                  <Link className="chip" href={`/rooms/${r.slug}`}>
                    {r.name.en}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      <div style={{ marginTop: "var(--section)" }}>
        <BookingCta />
      </div>
      <JsonLd data={hotelRoomLd} />
    </div>
  );
}
