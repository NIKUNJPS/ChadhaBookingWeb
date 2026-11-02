import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { getFaqs, getRoomTypes, getSiteSettings } from "@/lib/cms";
import { telHref } from "@/lib/placeholders";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { Breadcrumbs, Eyebrow, Faq, JsonLd } from "@/components/ui/Primitives";
import { OrnamentDivider } from "@/components/ui/Motifs";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { BookingForm } from "@/components/forms/BookingForm";

export const metadata: Metadata = pageMetadata({
  title: "Book a Room in Nashik near Ramkund, Panchavati",
  description:
    "Send a room booking request to Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik. Receive a booking reference instantly. Check-out 10:00 AM · Main gate closes 10:00 PM.",
  path: "/book",
  image: images.guestRoom,
});

export default async function BookPage() {
  const [settings, rooms, faqs] = await Promise.all([getSiteSettings(), getRoomTypes(), getFaqs()]);
  const bookable = rooms.filter((r) => r.bookable).map((r) => ({ slug: r.slug, name: r.name.en }));

  return (
    <div className="page-plain book-page bg-jaali">
      <div className="container">
        <Breadcrumbs items={[{ name: "Book a Room", path: "/book" }]} />
        <header className="book-head">
          <Eyebrow en="Plan your stay" hi="अपना प्रवास निर्धारित करें" />
          <h1 className="section-title">
            Book a <em>Room</em>
          </h1>
          <OrnamentDivider />
          <p className="section-lead">
            Send us your booking request. You will receive a booking reference immediately, and the Dharamshala will contact you to confirm availability.
          </p>
        </header>

        <div className="book-grid">
          <div>
            <Suspense fallback={<div className="booking-form card" style={{ minHeight: 600 }} aria-busy="true" />}>
              <BookingForm
                roomTypes={bookable}
                checkOutTime={settings.timings.checkOut}
                gateClosingTime={settings.timings.gateClosing}
                whatsappNumbers={settings.contact.notifyNumbers}
                phones={[settings.contact.phone, settings.contact.altPhone].filter(Boolean)}
              />
            </Suspense>
          </div>

          <aside className="book-aside" aria-label="Booking information">
            <GuestNotice timings={settings.timings} variant="compact" id="guest-information" />

            <div className="book-room card">
              <div className="img-frame book-room-img">
                <Image src={images.guestRoom.src} alt={images.guestRoom.alt} fill sizes="(max-width: 1024px) 100vw, 380px" placeholder="blur" style={{ objectFit: "cover" }} />
              </div>
              <div className="book-room-body">
                <p className="book-room-name">
                  Guest Room <span lang="hi" className="hi">अतिथि कक्ष</span>
                </p>
                <p className="muted-p">{settings.totalRooms} rooms · Clean bedding · Ceiling fan · Traditional architecture</p>
              </div>
            </div>

            <div className="steps card">
              <p className="steps-title">How it works</p>
              <ol>
                <li>
                  <span>1</span>
                  <p>
                    <strong>Send your request</strong> with dates and guest details.
                  </p>
                </li>
                <li>
                  <span>2</span>
                  <p>
                    <strong>Receive a booking reference</strong> on screen instantly.
                  </p>
                </li>
                <li>
                  <span>3</span>
                  <p>
                    <strong>The Dharamshala contacts you</strong> to confirm availability.
                  </p>
                </li>
              </ol>
              <p className="steps-note">
                <Icon name="shield" size={18} /> No online payment is collected.
              </p>
              <p className="steps-note">
                <Icon name="info" size={18} />
                <span>
                  <strong>Two national ID proofs</strong> are required for each guest at check-in.
                </span>
              </p>
              <p className="steps-note">
                <Icon name="calendar" size={18} />
                <span>To cancel, please call the official number with your booking reference.</span>
              </p>
              <p className="steps-note">
                <Icon name="phone" size={18} />
                <span>
                  Prefer to call? <a href={telHref(settings.contact.phone)}>{settings.contact.phone}</a> /{" "}
                  <a href={telHref(settings.contact.altPhone)}>{settings.contact.altPhone}</a>
                </span>
              </p>
            </div>
          </aside>
        </div>

        <section className="book-faq" aria-labelledby="book-faq-title">
          <h2 id="book-faq-title" className="room-section-title center">
            Frequently asked questions
          </h2>
          <OrnamentDivider />
          <Faq items={faqs} />
        </section>
      </div>
      <JsonLd data={faqJsonLd(faqs)} />
    </div>
  );
}
