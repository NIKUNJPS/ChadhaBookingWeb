import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { getShahStores, getSiteSettings } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { BellRow } from "@/components/ui/Motifs";
import { PageHero, SectionHeading } from "@/components/ui/Primitives";
import { BookingCta, StoreCategories } from "@/components/sections/Sections";
import { ShlokaBlock } from "@/components/devotional/Devotional";
import { getShlokas } from "@/lib/cms";

export const metadata: Metadata = pageMetadata({
  title: "About — Dharamshala in Panchavati, Nashik",
  description:
    "About Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik — 11 family guest rooms in traditional architecture, with Shree Gopal Krishna Mandir and Shah Stores within the premises.",
  path: "/about",
  image: images.frontFacade,
});

export default async function AboutPage() {
  const [settings, store, shlokas] = await Promise.all([getSiteSettings(), getShahStores(), getShlokas()]);

  return (
    <>
      <PageHero
        image={images.frontFacade}
        position="60% 40%"
        shade="left"
        eyebrow="About us"
        eyebrowHi="परिचय"
        title="About Shree Ganeshdas Gopaldas Chadha Dharamshala"
        subtitle="A peaceful, family-friendly place to stay in Nashik — with a mandir and an everyday store within the premises."
        crumbs={[{ name: "About", path: "/about" }]}
      />

      {/* Our Dharamshala */}
      <section className="section bg-jaali" aria-labelledby="our-dharamshala">
        <div className="container split">
          <div>
            <SectionHeading align="left" en="Our Dharamshala" hi="हमारी धर्मशाला" id="our-dharamshala" title={<>A home for <em>families & devotees</em></>} />
            <div className="prose" data-reveal>
              <p className="lead">
                {settings.name.en} is a Dharamshala in Panchavati, {settings.city} — near Ramkund on the holy Godavari — offering {settings.totalRooms} clean and simple guest rooms in a calm, devotional setting.
              </p>
              <p>
                The premises bring together three things a visiting family needs: a peaceful room to rest, <strong>Shree Gopal Krishna Mandir</strong> for darshan and prayer, and <strong>Shah Stores</strong> for groceries, dry fruits and everyday essentials.
              </p>
              <p className="placeholder-block">
                <span className="placeholder">Add the official history of the Dharamshala here — founding, family / trust and its purpose — once supplied.</span>
              </p>
            </div>
          </div>
          <div className="about-stack" data-reveal="image">
            <div className="img-frame about-stack-a">
              <Image src={images.facadeSignboard.src} alt={images.facadeSignboard.alt} fill sizes="(max-width: 900px) 90vw, 40vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
            <ul className="about-stats card">
              <li>
                <strong>{settings.totalRooms}</strong>
                <span>Guest rooms</span>
              </li>
              <li>
                <strong>1</strong>
                <span>Mandir within premises</span>
              </li>
              <li>
                <strong>1</strong>
                <span>In-house store</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Heritage & Architecture */}
      <section className="section" aria-labelledby="heritage">
        <div className="container">
          <SectionHeading
            en="Heritage & Architecture"
            hi="विरासत व वास्तुकला"
            id="heritage"
            title={<>Built in the <em>traditional</em> way</>}
            lead={<p>Soft peach walls, deep-brown wooden doors and shutters, exposed roof beams, arched openings, hand-carved jaali, patterned floor tiles and a tiled sloping roof give the Dharamshala its warm, timeless character.</p>}
          />
          <div className="about-arch-grid">
            {[images.passage, images.courtyardSkylight, images.balconyJaali, images.exteriorFacade].map((img, i) => (
              <div key={img.alt} className={`img-frame img-zoom about-arch-${i}`} data-reveal="image" style={{ "--delay": `${i * 0.1}s` } as React.CSSProperties}>
                <Image src={img.src} alt={img.alt} fill sizes="(max-width: 900px) 50vw, 25vw" placeholder="blur" style={{ objectFit: "cover" }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* A Peaceful Place to Stay + Hospitality */}
      <section className="section bg-peach" aria-labelledby="peaceful">
        <div className="container split split-reverse">
          <div className="img-frame arch-frame about-room-img" data-reveal="image">
            <Image src={images.guestRoom.src} alt={images.guestRoom.alt} fill sizes="(max-width: 900px) 90vw, 45vw" placeholder="blur" style={{ objectFit: "cover" }} />
          </div>
          <div>
            <SectionHeading align="left" en="A Peaceful Place to Stay" hi="शांतिपूर्ण प्रवास" id="peaceful" title={<>Rest, <em>simply</em></>} />
            <div className="prose" data-reveal>
              <p>
                Rooms are airy and uncluttered, with comfortable beds and fresh bedsheets, ceiling fans, wooden windows and seating. Every room has its own attached bathroom, and each room comfortably accommodates a whole family.
              </p>
              <h3>Guest Hospitality — <span lang="sa" className="hi">अतिथिदेवो भव</span></h3>
              <p>
                We welcome individuals, families and devotees with courtesy and care. To keep the premises peaceful and secure for everyone, please note: check-out time is <strong>{settings.timings.checkOut}</strong> and the main gate closes at <strong>{settings.timings.gateClosing}</strong>.
              </p>
            </div>
            <ul className="tick-list" data-reveal>
              {["Family-friendly accommodation", "Devotional, peaceful environment", "Clean and simple rooms", "Temple and store within the premises"].map((t) => (
                <li key={t}>
                  <Icon name="check" size={20} /> {t}
                </li>
              ))}
            </ul>
            <div className="btn-row" data-reveal>
              <Link href="/rooms" className="btn btn-primary">
                View Rooms
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight bg-cream" aria-label="Atithi Devo Bhava">
        <div className="container container-narrow">
          <ShlokaBlock shloka={shlokas.atithiDevo} />
        </div>
      </section>

      {/* Mandir */}
      <section className="section bg-wood about-mandir" aria-labelledby="about-mandir">
        <div className="container split">
          <div>
            <BellRow className="left" />
            <SectionHeading align="left" en="Divine Presence" hi="श्री गोपाल कृष्ण मंदिर" id="about-mandir" title={<>Shree Gopal Krishna <em>Mandir</em></>} />
            <div data-reveal>
              <p>
                Within the premises is Shree Gopal Krishna Mandir. Its carved doors — Shri Krishna with his flute beside a peacock — welcome devotees, and inside, the mandir sits at the end of a sunlit courtyard where guests may pause for darshan during their stay.
              </p>
              <Link href="/mandir" className="btn btn-gold-outline">
                Visit the Mandir
              </Link>
            </div>
          </div>
          <div className="img-frame arch-frame about-mandir-img" data-reveal="image">
            <Image src={images.murtiMukh.src} alt={images.murtiMukh.alt} fill sizes="(max-width: 900px) 80vw, 36vw" placeholder="blur" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
          </div>
        </div>
      </section>

      {/* Shah Stores */}
      <section className="section bg-cream" aria-labelledby="about-store">
        <div className="container">
          <SectionHeading
            en="Shah Stores"
            hi="शाह स्टोअर्स"
            id="about-store"
            title={<>Everyday essentials, <em>at the entrance</em></>}
            lead={<p>{store.description[0]}</p>}
          />
          <StoreCategories store={store} />
          <p className="center-link" data-reveal>
            <Link href="/shah-stores" className="text-link">
              More about Shah Stores
            </Link>
          </p>
        </div>
      </section>

      <BookingCta image={images.courtyardMandir} />
    </>
  );
}
