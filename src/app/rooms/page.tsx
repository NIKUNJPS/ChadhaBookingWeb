import type { Metadata } from "next";
import { images } from "@/content/images";
import { getFaqs, getRoomTypes, getSiteSettings } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { Faq, PageHero, SectionHeading } from "@/components/ui/Primitives";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { BookingCta, RoomCard } from "@/components/sections/Sections";

export const metadata: Metadata = pageMetadata({
  title: "Rooms in Nashik near Ramkund — Family Rooms & Bunk Beds",
  description:
    "11 clean, peaceful family rooms with attached bathrooms, plus bunk beds with lockers, at Shree Ganeshdas Gopaldas Chadha Dharamshala, Ramkund, Panchavati, Nashik. Check-out 10:00 AM.",
  path: "/rooms",
  image: images.guestRoom,
});

export default async function RoomsPage() {
  const [settings, rooms, faqs] = await Promise.all([getSiteSettings(), getRoomTypes(), getFaqs()]);

  return (
    <>
      <PageHero
        image={images.guestRoom}
        eyebrow="Our Rooms"
        eyebrowHi="हमारे कमरे"
        title="11 Rooms. A Simple, Peaceful Stay."
        subtitle="Family rooms and bunk beds with lockers — clean bedding and warm wooden architecture, within the same premises as Shree Gopal Krishna Mandir."
        crumbs={[{ name: "Rooms", path: "/rooms" }]}
      />

      <section className="section bg-peach" aria-labelledby="room-types">
        <div className="container">
          <SectionHeading
            en="Room Categories"
            hi="कक्ष श्रेणियाँ"
            id="room-types"
            title={<>Choose your <em>room</em></>}
            lead={<p>Choose one of our {settings.totalRooms} family rooms, or a bunk bed with a personal locker. Send a booking request and the Dharamshala will confirm availability.</p>}
          />
          <div className="room-list">
            {rooms.map((room) => (
              <RoomCard key={room.slug} room={room} headingLevel="h2" />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="rooms-info">
        <div className="container guest-info-grid">
          <div data-reveal>
            <GuestNotice timings={settings.timings} id="rooms-notice" />
          </div>
          <div>
            <SectionHeading align="left" en="Before you book" hi="बुकिंग से पहले" id="rooms-info" title="Frequently asked" ornament={false} />
            <Faq items={faqs} />
          </div>
        </div>
      </section>

      <BookingCta />
    </>
  );
}
