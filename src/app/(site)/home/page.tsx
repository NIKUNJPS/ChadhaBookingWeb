import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { images } from "@/content/images";
import {
  getFacilities,
  getFaqs,
  getGallery,
  getLandmarks,
  getMandir,
  getNearbyPlaces,
  getRoomTypes,
  getShahStores,
  getSiteSettings,
} from "@/lib/cms";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { BellRow, FluteFeather, OrnamentDivider, PeacockFeather } from "@/components/ui/Motifs";
import { Eyebrow, Faq, JsonLd, Particles, SectionHeading, Value } from "@/components/ui/Primitives";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { BookingCta, FacilitiesGrid, LocationBlock, RoomCard, StoreCategories } from "@/components/sections/Sections";
import { EventsInvite, NearbyPlaces } from "@/components/devotional/Devotional";
import { locality } from "@/content/devotional";

export const metadata: Metadata = pageMetadata({ path: "/home", image: images.frontFacade });

export default async function HomePage() {
  const [settings, rooms, mandir, store, facilities, gallery, landmarks, faqs, nearby] = await Promise.all([
    getSiteSettings(),
    getRoomTypes(),
    getMandir(),
    getShahStores(),
    getFacilities(),
    getGallery(),
    getLandmarks(),
    getFaqs(),
    getNearbyPlaces(),
  ]);

  return (
    <>
      {/* 1 ─ HERO */}
      <section className="hero" data-hero aria-labelledby="hero-title">
        <div className="hero-media">
          <Image
            src={images.frontFacade.src}
            alt={images.frontFacade.alt}
            fill
            priority
            sizes="100vw"
            quality={75}
            placeholder="blur"
            style={{ objectFit: "cover", objectPosition: "50% 55%" }}
          />
        </div>
        <div className="hero-overlay" aria-hidden="true" />
        <div className="container hero-content">
          {settings.devotionalLine.enabled ? (
            <p className="hero-devotional hi-display" lang="hi">
              {settings.devotionalLine.text}
            </p>
          ) : null}
          <h1 id="hero-title" className="hero-title">
            <span className="hero-title-hi hi-display" lang="hi">
              {settings.name.hi}
            </span>
            <span className="hero-title-en">{settings.name.en}</span>
            <span className="hero-locality">
              <span lang="hi" className="hi">{settings.locality.hi}, नाशिक</span>
              <span aria-hidden="true"> · </span>
              {settings.locality.en}, {settings.city}
            </span>
          </h1>
          <p className="hero-tagline hi-display" lang="hi">
            परंपरा <span aria-hidden="true">•</span> भक्ति <span aria-hidden="true">•</span> आतिथ्य
          </p>
          <OrnamentDivider className="hero-ornament" />
          <p className="hero-copy">{settings.tagline.en}</p>
          <p className="hero-copy-hi hi" lang="hi">
            परंपरा, भक्ति और आतिथ्य का शांत संगम
          </p>
          <div className="btn-row hero-ctas">
            <Link href="/book" className="btn btn-accent btn-lg">
              Book a Room
            </Link>
            <Link href="/mandir" className="btn btn-light btn-lg">
              Explore the Mandir
            </Link>
          </div>
        </div>
        <a href="#introduction" className="hero-scroll" aria-label="Scroll to introduction">
          <span />
        </a>
      </section>

      {/* 2 ─ QUICK INFORMATION */}
      <section className="info-strip-wrap" aria-label="At a glance">
        <div className="container">
          <ul className="info-strip">
            {[
              { icon: "bed", en: "11 Family Rooms", hi: "11 पारिवारिक कक्ष" },
              { icon: "temple", en: "Shree Gopal Krishna Mandir", hi: "मंदिर परिसर में" },
              { icon: "store", en: "In-house Shah Stores", hi: "शाह स्टोअर्स" },
              { icon: "pin", en: "First Premises near Ramkund", hi: "रामकुंड के पास पहला परिसर" },
            ].map((it, i) => (
              <li key={it.en} data-reveal style={{ "--delay": `${i * 0.1}s` } as React.CSSProperties}>
                <span className="info-icon">
                  <Icon name={it.icon as "bed"} size={26} />
                </span>
                <span className="info-text">
                  <strong>{it.en}</strong>
                  <span lang="hi" className="hi">{it.hi}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 ─ DHARAMSHALA INTRODUCTION */}
      <section id="introduction" className="section intro bg-jaali" aria-labelledby="intro-title">
        <PeacockFeather className="intro-feather" size={150} />
        <div className="container intro-grid">
          <div className="intro-text">
            <SectionHeading
              align="left"
              en="Our Dharamshala"
              hi="हमारी धर्मशाला"
              id="intro-title"
              titleLang="hi"
              title="जहाँ ठहरना भी एक आध्यात्मिक अनुभव है"
            />
            <div data-reveal>
              <p className="lead">
                Where even a stay becomes a spiritual experience. Shree Ganeshdas Gopaldas Chadha Dharamshala offers a clean, peaceful place to rest in Panchavati, {settings.city} — near Ramkund on the holy Godavari — and is also home to{" "}
                <strong>Shree Gopal Krishna Mandir</strong>, right within the premises.
              </p>
              <p className="muted-p">
                With {settings.totalRooms} guest rooms, warm wooden architecture, a sunlit courtyard and Shah Stores at the entrance for everyday needs, it is a simple and trustworthy home for families, pilgrims and travellers.
              </p>
              <p className="muted-p">
                As the <strong>first premises near Ramkund</strong>, it is the <strong>best place to stay for the upcoming Simhastha Kumbh Mela 2027</strong> — steps from the main Kumbh snan ghat, and close to Kalaram Mandir, Kapaleshwar Mahadev and Sita Gufa. A convenient base for Godavari snan, Panchavati darshan and day yatras to Trimbakeshwar.
              </p>
            </div>
            <p className="intro-atithi" data-reveal>
              <span lang="sa" className="hi-display">॥ अतिथिदेवो भव ॥</span>
              <span>“Revere the guest as the Divine” — <em>Taittiriya Upanishad</em></span>
            </p>
            <ul className="intro-points" data-reveal>
              <li>
                <Icon name="bed" size={22} /> {settings.totalRooms} guest rooms
              </li>
              <li>
                <Icon name="temple" size={22} /> Mandir within the premises
              </li>
              <li>
                <Icon name="pin" size={22} /> First premises near Ramkund
              </li>
              <li>
                <Icon name="family" size={22} /> Family-friendly & peaceful
              </li>
            </ul>
            <div className="btn-row" data-reveal>
              <Link href="/mandir" className="btn btn-primary">
                Visit the Mandir
              </Link>
              <Link href="/about" className="text-link">
                About the Dharamshala
              </Link>
            </div>
          </div>
          <div className="intro-visual">
            <div className="intro-arch img-frame arch-frame" data-reveal="image">
              <Image src={images.murtiCanopy.src} alt={images.murtiCanopy.alt} fill sizes="(max-width: 900px) 90vw, 42vw" placeholder="blur" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
            </div>
            <div className="intro-caption card" data-reveal style={{ "--delay": "0.25s" } as React.CSSProperties}>
              <BellRow />
              <p className="intro-caption-hi hi-display" lang="hi">
                श्री गोपाल कृष्ण मंदिर
              </p>
              <p className="intro-caption-en">Within the Dharamshala premises</p>
            </div>
            <div className="intro-small img-frame" data-reveal="image" style={{ "--delay": "0.15s" } as React.CSSProperties}>
              <Image src={images.exteriorFacade.src} alt={images.exteriorFacade.alt} fill sizes="(max-width: 900px) 50vw, 20vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
          </div>
        </div>
      </section>

      {/* 4 ─ SHREE GOPAL KRISHNA MANDIR — Experience the Divine */}
      <section className="section divine bg-wood" aria-labelledby="divine-title">
        <Particles count={18} />
        <div className="divine-glow" aria-hidden="true" />
        <div className="container divine-inner">
          <div className="divine-head" data-reveal>
            <FluteFeather className="divine-flute" size={200} />
            <Eyebrow en="Divine Presence" hi="श्री गोपाल कृष्ण मंदिर" />
            <h2 id="divine-title" className="section-title">
              Experience the <em>Divine</em>
            </h2>
            <OrnamentDivider />
            <p className="section-lead">{mandir.introduction[0]}</p>
          </div>

          <div className="divine-mosaic">
            <figure className="divine-tile tile-a parallax-frame" data-reveal="image">
              <div className="parallax-media" data-parallax="0.06">
                <Image src={images.mandirEntranceDoor.src} alt={images.mandirEntranceDoor.alt} fill sizes="(max-width: 900px) 100vw, 34vw" placeholder="blur" style={{ objectFit: "cover" }} />
              </div>
              <figcaption>
                <span>Temple entrance</span> Carved doors — Shri Krishna & peacock
              </figcaption>
            </figure>
            <figure className="divine-tile tile-b parallax-frame" data-reveal="image" style={{ "--delay": "0.1s" } as React.CSSProperties}>
              <div className="parallax-media" data-parallax="0.1">
                <Image src={images.murtiDarshan.src} alt={images.murtiDarshan.alt} fill sizes="(max-width: 900px) 100vw, 34vw" placeholder="blur" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
              </div>
              <figcaption>
                <span>Darshan</span> Venu-dhari Shree Gopal Krishna
              </figcaption>
            </figure>
            <figure className="divine-tile tile-c parallax-frame" data-reveal="image" style={{ "--delay": "0.2s" } as React.CSSProperties}>
              <div className="parallax-media" data-parallax="0.05">
                <Image src={images.murtiMukh.src} alt={images.murtiMukh.alt} fill sizes="(max-width: 900px) 100vw, 28vw" placeholder="blur" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
              </div>
              <figcaption>
                <span>Shringar</span> Mukh darshan
              </figcaption>
            </figure>
            <figure className="divine-tile tile-d parallax-frame" data-reveal="image" style={{ "--delay": "0.3s" } as React.CSSProperties}>
              <div className="parallax-media" data-parallax="0.08">
                <Image src={images.mandirUtsav.src} alt={images.mandirUtsav.alt} fill sizes="(max-width: 900px) 100vw, 28vw" placeholder="blur" style={{ objectFit: "cover" }} />
              </div>
              <figcaption>
                <span>Utsav</span> The mandir dressed for festivals
              </figcaption>
            </figure>
          </div>

          <div className="divine-foot" data-reveal>
            <dl className="divine-timings">
              <div>
                <dt>Darshan</dt>
                <dd>
                  <Value v={mandir.darshanTimings} />
                </dd>
              </div>
              <div>
                <dt>Aarti</dt>
                <dd>
                  <Value v={mandir.aartiTimings} />
                </dd>
              </div>
            </dl>
            <Link href="/mandir" className="btn btn-gold-outline">
              Visit the Mandir
            </Link>
          </div>
        </div>
      </section>

      {/* 4b ─ SACRED GATHERINGS */}
      <section className="section-tight bg-cream events-invite-wrap" aria-label="Religious events">
        <div className="container">
          <EventsInvite image={images.courtyardUtsav} />
        </div>
      </section>

      {/* 5 ─ ROOMS */}
      <section className="section bg-peach" aria-labelledby="rooms-title">
        <div className="container">
          <SectionHeading
            en="Our Rooms"
            hi="हमारे कमरे"
            id="rooms-title"
            title={
              <>
                11 Rooms. <em>A Simple, Peaceful Stay.</em>
              </>
            }
            lead={<p>Family rooms with attached bathrooms, and bunk beds with personal lockers for pilgrims and groups — clean, simple and close to the mandir.</p>}
          />
          {rooms.map((room) => (
            <RoomCard key={room.slug} room={room} />
          ))}
        </div>
      </section>

      {/* 6 ─ EXPERIENCE THE ARCHITECTURE */}
      <section className="section architecture" aria-labelledby="arch-title">
        <div className="container">
          <SectionHeading
            en="A Peaceful Stay"
            hi="शांतिपूर्ण प्रवास"
            id="arch-title"
            title={
              <>
                Experience the <em>Architecture</em>
              </>
            }
            lead={<p>Exposed wooden beams, hand-carved jaali, arched windows and patterned floors — a traditional home, lovingly preserved in every detail.</p>}
          />
          <div className="arch-rail">
            {[
              { img: images.passage, title: "Passages", hi: "गलियारे", text: "Wide, airy corridors under wooden roof beams around the courtyard." },
              { img: images.balconyJaali, title: "Carved Jaali", hi: "जाली", text: "Golden floral jaali frames the view from the balconies." },
              { img: images.exteriorFacade, title: "Facade", hi: "मुखौटा", text: "Peach walls, wooden shutters and a tiled sloping roof glowing at dusk." },
              { img: images.balcony, title: "Balconies", hi: "बालकनी", text: "Sunlit balconies with chairs, a table and a view of the trees." },
            ].map((c, i) => (
              <figure key={c.title} className="arch-card" data-reveal style={{ "--delay": `${i * 0.1}s` } as React.CSSProperties}>
                <div className="arch-card-img img-frame">
                  <Image src={c.img.src} alt="" aria-hidden="true" fill sizes="240px" quality={60} className="arch-card-bg" style={{ objectFit: "cover" }} />
                  <Image src={c.img.src} alt={c.img.alt} fill sizes="(max-width: 640px) 85vw, (max-width: 1100px) 45vw, 560px" placeholder="blur" style={{ objectFit: "contain" }} />
                </div>
                <figcaption>
                  <span className="arch-card-num" aria-hidden="true">0{i + 1}</span>
                  <h3>
                    {c.title} <span lang="hi" className="hi">{c.hi}</span>
                  </h3>
                  <p>{c.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7 ─ SHAH STORES */}
      <section className="section store-home bg-cream" aria-labelledby="store-title">
        <div className="container store-home-grid">
          <div className="store-home-visual" data-reveal="image">
            <div className="img-frame store-home-img frame-gold">
              <Image src={images.shahStoresStorefront.src} alt={images.shahStoresStorefront.alt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <div>
            <SectionHeading
              align="left"
              en="Within the Premises"
              hi="परिसर में"
              id="store-title"
              title={
                <>
                  <span lang="hi" className="hi-display">{store.name.hi}</span>
                  <span className="store-title-en"> {store.name.en}</span>
                </>
              }
              lead={
                <>
                  <p className="store-sub hi" lang="hi">{store.subtitle.hi}</p>
                  <p>Located at the entrance of the Dharamshala, Shah Stores keeps groceries, dry fruits and everyday essentials close at hand — and takes daan orders for the poor and needy, for Brahmins and Pandits, and for special occasions.</p>
                </>
              }
            />
            <StoreCategories store={store} />
            <div className="btn-row" style={{ marginTop: 28 }}>
              <Link href="/shah-stores" className="btn btn-primary">
                Visit Shah Stores
              </Link>
              <Link href="/shah-stores#daan" className="text-link">
                Daan orders · दान
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8 ─ FACILITIES */}
      <section className="section bg-jaali" aria-labelledby="facilities-title">
        <div className="container">
          <SectionHeading
            en="Facilities"
            hi="सुविधाएँ"
            id="facilities-title"
            title={
              <>
                Thoughtful, <em>simple comforts</em>
              </>
            }
          />
          <FacilitiesGrid items={facilities} />
          <p className="center-link" data-reveal>
            <Link href="/facilities" className="text-link">
              All facilities
            </Link>
          </p>
        </div>
      </section>

      {/* 9 ─ GALLERY */}
      <section className="section" aria-labelledby="gallery-title">
        <div className="container">
          <SectionHeading en="Gallery" hi="चित्र दीर्घा" id="gallery-title" title={<>Moments of <em>calm</em></>} />
          <div data-reveal>
            <GalleryGrid items={gallery.items} categories={gallery.categories} showFilters={false} limit={6} />
          </div>
          <p className="center-link" data-reveal>
            <Link href="/gallery" className="btn btn-outline">
              View full gallery
            </Link>
          </p>
        </div>
      </section>

      {/* 10 ─ IMPORTANT GUEST INFORMATION */}
      <section id="guest-information" className="section bg-peach guest-info" aria-labelledby="guest-info-title">
        <div className="container guest-info-grid">
          <div data-reveal>
            <GuestNotice timings={settings.timings} id="home-notice" />
          </div>
          <div>
            <SectionHeading align="left" en="Guest Information" hi="अतिथि जानकारी" id="guest-info-title" title="Good to know before you arrive" ornament={false} />
            <div data-reveal>
              <Faq items={faqs.slice(0, 5)} />
            </div>
          </div>
        </div>
        <JsonLd data={faqJsonLd(faqs)} />
      </section>

      {/* 11 ─ LOCATION */}
      <section className="section" aria-labelledby="location-title">
        <div className="container">
          <SectionHeading
            en="Location"
            hi="रामकुंड, पंचवटी"
            id="location-title"
            title={<>Near <em>Ramkund</em>, Panchavati</>}
            lead={<p>{locality.intro}</p>}
          />
          <NearbyPlaces places={nearby.walk.slice(0, 4)} />
          <p className="center-link" style={{ margin: "28px 0 56px" }} data-reveal>
            <Link href="/location#tirth" className="text-link">
              All nearby tirth & day yatras
            </Link>
          </p>
          <LocationBlock settings={settings} landmarks={landmarks} />
        </div>
      </section>

      {/* 12 ─ BOOKING CTA */}
      <BookingCta />
    </>
  );
}
