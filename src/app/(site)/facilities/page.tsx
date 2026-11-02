import Image from "next/image";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { getFacilities, getSiteSettings } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { PageHero, SectionHeading } from "@/components/ui/Primitives";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { BookingCta, FacilitiesGrid } from "@/components/sections/Sections";

export const metadata: Metadata = pageMetadata({
  title: "Facilities — Dharamshala Stay in Panchavati",
  description:
    "Facilities at Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik: 11 guest rooms, Shree Gopal Krishna Mandir, Shah Stores, balconies, courtyard, ceiling fans and an attached bathroom in every room.",
  path: "/facilities",
  image: images.passage,
});

export default async function FacilitiesPage() {
  const [settings, facilities] = await Promise.all([getSiteSettings(), getFacilities()]);

  return (
    <>
      <PageHero
        image={images.passage}
        position="50% 60%"
        eyebrow="Facilities"
        eyebrowHi="सुविधाएँ"
        title="Simple comforts, thoughtfully kept"
        subtitle="Everything listed here is available at the Dharamshala today. More facilities will be added as they are confirmed."
        crumbs={[{ name: "Facilities", path: "/facilities" }]}
      />

      <section className="section bg-jaali" aria-labelledby="facility-list">
        <div className="container">
          <SectionHeading en="Within the Premises" hi="परिसर में" id="facility-list" title={<>What you&apos;ll <em>find here</em></>} />
          <FacilitiesGrid items={facilities} />
        </div>
      </section>

      <section className="section" aria-labelledby="facility-spaces">
        <div className="container">
          <SectionHeading en="Spaces" hi="स्थान" id="facility-spaces" title={<>Courtyard, passages & <em>balconies</em></>} />
          <div className="spaces-grid">
            {[
              { img: images.courtyardMandir, title: "Courtyard", hi: "आँगन", text: "A skylit courtyard with wooden galleries, leading to the mandir." },
              { img: images.passage, title: "Passages", hi: "गलियारे", text: "Wide passages with terracotta tiles and wooden roof beams around the courtyard." },
              { img: images.balcony, title: "Balconies", hi: "बालकनी", text: "Airy balconies with seating, framed by a golden floral jaali." },
              { img: images.bathroom, title: "Attached Bathrooms", hi: "संलग्न स्नानघर", text: "Every room has its own clean attached bathroom." },
            ].map((s, i) => (
              <figure key={s.title} className="space-card" data-reveal style={{ "--delay": `${(i % 2) * 0.1}s` } as React.CSSProperties}>
                <div className="img-frame img-zoom">
                  <Image src={s.img.src} alt={s.img.alt} fill sizes="(max-width: 700px) 100vw, 50vw" placeholder="blur" style={{ objectFit: "cover" }} />
                </div>
                <figcaption>
                  <h3>
                    {s.title} <span lang="hi" className="hi">{s.hi}</span>
                  </h3>
                  <p>{s.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-peach" aria-labelledby="facility-note">
        <div className="container guest-info-grid">
          <div>
            <SectionHeading align="left" en="Please note" hi="कृपया ध्यान दें" id="facility-note" title="Ask us about anything else" ornament={false} />
            <p className="muted-p" data-reveal>
              If you need a facility that is not listed here, please contact the Dharamshala before your visit so we can tell you what is available.
            </p>
            <p className="check-line" data-reveal>
              <Icon name="info" size={20} /> Only confirmed facilities are listed on this page.
            </p>
          </div>
          <div data-reveal>
            <GuestNotice timings={settings.timings} variant="compact" />
          </div>
        </div>
      </section>

      <BookingCta />
    </>
  );
}
