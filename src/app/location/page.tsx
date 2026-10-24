import Image from "next/image";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { locality } from "@/content/devotional";
import { getLandmarks, getNearbyPlaces, getSiteSettings } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { Icon } from "@/components/ui/Icon";
import { JsonLd, PageHero, SectionHeading } from "@/components/ui/Primitives";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { LocationBlock } from "@/components/sections/Sections";
import { NearbyPlaces } from "@/components/devotional/Devotional";

export const metadata: Metadata = pageMetadata({
  title: "Location — Near Ramkund & Kalaram Mandir, Panchavati",
  description:
    "Shree Ganeshdas Gopaldas Chadha Dharamshala is the first premises near Ramkund, Panchavati, Nashik — the best stay for the Simhastha Kumbh Mela 2027, close to Kalaram Mandir, Kapaleshwar Mahadev, Sita Gufa and the Godavari ghats. Directions, nearby tirth and day yatras to Trimbakeshwar and more.",
  path: "/location",
  image: images.frontFacade,
});

export default async function LocationPage() {
  const [settings, landmarks, nearby] = await Promise.all([getSiteSettings(), getLandmarks(), getNearbyPlaces()]);

  const placesLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Sacred places near Shree Ganeshdas Gopaldas Chadha Dharamshala, Panchavati, Nashik",
    url: absoluteUrl("/location#tirth"),
    itemListElement: [...nearby.walk, ...nearby.yatra].map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@type": "TouristAttraction", name: p.name, alternateName: p.hi, description: p.description },
    })),
  };

  return (
    <>
      <PageHero
        image={images.frontFacade}
        position="60% 60%"
        shade="left"
        eyebrow="Location"
        eyebrowHi="स्थान"
        titleHi="रामकुंड, पंचवटी"
        title="Near Ramkund, Panchavati"
        subtitle={`${settings.name.en}, ${settings.city} — the first premises near Ramkund, in the sacred land of Shri Ram's vanvas, on the banks of the Godavari.`}
        crumbs={[{ name: "Location", path: "/location" }]}
      >
        <div className="btn-row">
          <a href="#tirth" className="btn btn-light">
            Nearby tirth
          </a>
        </div>
      </PageHero>

      <section className="section bg-jaali" aria-labelledby="loc-title">
        <div className="container">
          <SectionHeading en="Address & Map" hi="पता व नक्शा" id="loc-title" title={<>Find us in <em>Panchavati</em></>} />
          <LocationBlock settings={settings} landmarks={landmarks} />
        </div>
      </section>

      {/* Panchavati intro */}
      <section className="section panchavati" aria-labelledby="panchavati-title">
        <div className="container split">
          <div>
            <SectionHeading align="left" en="Panchavati" hi="पंचवटी" id="panchavati-title" title={<>Where Shri Ram <em>once dwelt</em></>} />
            <div className="prose" data-reveal>
              <p className="lead">{locality.intro}</p>
              <p>
                Named after its five sacred banyan trees (<span lang="hi" className="hi">पंच वट</span>), Panchavati is among the holiest places of Nashik. Ramkund on the Godavari is the heart of the Simhastha Kumbh Mela, and the lanes around it are lined with ancient temples.
              </p>
            </div>
          </div>
          <div className="img-frame arch-frame panchavati-img" data-reveal="image">
            <Image src={images.exteriorFacade.src} alt={images.exteriorFacade.alt} fill sizes="(max-width: 900px) 90vw, 42vw" placeholder="blur" style={{ objectFit: "cover" }} />
          </div>
        </div>
      </section>

      {/* Walking-distance tirth */}
      <section id="tirth" className="section bg-peach" aria-labelledby="tirth-title">
        <div className="container">
          <SectionHeading
            en="Tirth Darshan"
            hi="पंचवटी तीर्थ दर्शन"
            id="tirth-title"
            title={<>Sacred places <em>around Ramkund</em></>}
            lead={<p>Temples, ghats and Ramayan sites in Panchavati, close to the Dharamshala.</p>}
          />
          <NearbyPlaces places={nearby.walk} />
        </div>
      </section>

      {/* Day yatras */}
      <section className="section" aria-labelledby="yatra-title">
        <div className="container">
          <SectionHeading
            en="Day Yatra"
            hi="एक दिवसीय यात्रा"
            id="yatra-title"
            title={<>Pilgrimages <em>from Nashik</em></>}
            lead={<p>Revered shrines within easy reach for a day&apos;s yatra.</p>}
          />
          <NearbyPlaces places={nearby.yatra} variant="list" />
          <p className="center muted-p small-note" data-reveal>
            <Icon name="info" size={16} /> Distances are approximate road distances from Panchavati.
          </p>
        </div>
      </section>

      <section className="section bg-cream" aria-labelledby="arrive-title">
        <div className="container guest-info-grid">
          <div>
            <SectionHeading align="left" en="Arriving" hi="आगमन" id="arrive-title" title="Plan your arrival" ornament={false} />
            <ul className="tick-list" data-reveal>
              <li>
                <Icon name="gate" size={20} />
                <span>
                  The main gate closes at <strong>{settings.timings.gateClosing}</strong>.
                </span>
              </li>
              <li>
                <Icon name="clock" size={20} />
                <span>
                  Check-out time is <strong>{settings.timings.checkOut}</strong>.
                </span>
              </li>
              <li>
                <Icon name="phone" size={20} />
                <span>For late or early arrivals, please contact the Dharamshala in advance.</span>
              </li>
              <li>
                <Icon name="store" size={20} />
                <span>Look for Shah Stores and the carved mandir doors at the front of the building.</span>
              </li>
            </ul>
          </div>
          <div data-reveal>
            <GuestNotice timings={settings.timings} />
          </div>
        </div>
      </section>
      <JsonLd data={placesLd} />
    </>
  );
}
