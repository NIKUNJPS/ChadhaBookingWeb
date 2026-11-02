import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { getGallery, getMandir, getNearbyPlaces, getSacredEvents, getShlokas, getSiteSettings } from "@/lib/cms";
import { pageMetadata, templeJsonLd } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { BellRow, FluteFeather, Lotus, OrnamentDivider, PeacockFeather } from "@/components/ui/Motifs";
import { Breadcrumbs, Eyebrow, JsonLd, Particles, SectionHeading, Value } from "@/components/ui/Primitives";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { DarshanSlideshow } from "@/components/devotional/DarshanSlideshow";
import { MandirHero, NearbyPlaces, SacredEventsGrid, ShlokaBlock } from "@/components/devotional/Devotional";

export const metadata: Metadata = pageMetadata({
  title: "Shree Gopal Krishna Mandir, Panchavati",
  description:
    "Darshan of Shree Gopal Krishna (श्री गोपाल कृष्ण मंदिर) within Shree Ganeshdas Gopaldas Chadha Dharamshala, near Ramkund, Panchavati, Nashik — shringar darshan, utsav, Bhagwat Saptah and visitor information.",
  path: "/mandir",
  image: images.murtiDarshan,
});

const darshanSlides = [
  { ...images.murtiDarshan, title: "Venu-dhari Shree Gopal Krishna", hi: "वेणुधारी श्री गोपाल कृष्ण" },
  { ...images.murtiMukh, title: "Mukh darshan", hi: "मुख दर्शन" },
  { ...images.murtiShringar, title: "Pushp shringar", hi: "पुष्प शृंगार" },
  { ...images.murtiFlute, title: "Murli Manohar", hi: "मुरली मनोहर" },
  { ...images.murtiCanopy, title: "Beneath the golden canopy", hi: "स्वर्ण छत्र तले" },
  { ...images.murtiPushp, title: "Amid peacock feathers", hi: "मोरपंख व पुष्पों के बीच" },
  { ...images.shrineGarlands, title: "The garbhagriha adorned with torans", hi: "तोरणों से सजा गर्भगृह" },
];

export default async function MandirPage() {
  const [settings, mandir, gallery, shlokas, sacred, nearby] = await Promise.all([
    getSiteSettings(),
    getMandir(),
    getGallery(),
    getShlokas(),
    getSacredEvents(),
    getNearbyPlaces(),
  ]);
  const mandirPhotos = gallery.items.filter((g) => g.categories.includes("mandir"));

  return (
    <>
      {/* 1 ─ पट दर्शन: the doors part to reveal the Lord */}
      <MandirHero image={images.murtiDarshan}>
        <Breadcrumbs items={[{ name: "Mandir", path: "/mandir" }]} />
        <p className="mandir-hero-jai hi-display" lang="hi">
          ॥ जय श्री कृष्ण ॥
        </p>
        <h1 id="mandir-hero-title" className="mandir-hero-title">
          <span className="hi-display" lang="hi">
            श्री गोपाल कृष्ण मंदिर
          </span>
          <span className="mandir-hero-en">Shree Gopal Krishna Mandir</span>
        </h1>
        <p className="mandir-hero-sub">
          Within the Dharamshala premises · {settings.locality.en}, {settings.city}
        </p>
        <div className="btn-row mandir-hero-ctas">
          <a href="#darshan" className="btn btn-accent">
            Shringar Darshan
          </a>
          <a href="#visitor-information" className="btn btn-light">
            Visitor information
          </a>
        </div>
      </MandirHero>

      {/* 2 ─ Introduction + वन्दना */}
      <section className="section mandir-intro bg-jaali" aria-labelledby="mandir-intro">
        <PeacockFeather className="mandir-feather-l" size={170} />
        <PeacockFeather className="mandir-feather-r" size={170} />
        <div className="container container-narrow center">
          <BellRow />
          <SectionHeading en="The Mandir" hi="मंदिर परिचय" id="mandir-intro" title={<>A quiet sanctum in <em>Panchavati</em></>} />
          <div className="prose mandir-prose" data-reveal>
            {mandir.introduction.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
            <p>
              Set in Panchavati near Ramkund — the sacred land of Shri Ram&apos;s vanvas on the banks of the Godavari — the mandir makes every stay here a quiet pilgrimage.
            </p>
          </div>
          <ShlokaBlock shloka={shlokas.krishnaVandana} />
        </div>
      </section>

      {/* 3 ─ शृंगार दर्शन slideshow */}
      <section id="darshan" className="section bg-wood mandir-darshan" aria-labelledby="darshan-title">
        <Particles count={22} />
        <div className="divine-glow" aria-hidden="true" />
        <div className="container mandir-darshan-inner">
          <div className="divine-head" data-reveal>
            <FluteFeather className="divine-flute" size={200} />
            <Eyebrow en="Shringar Darshan" hi="शृंगार दर्शन" />
            <h2 id="darshan-title" className="section-title">
              Behold <em>Murli Manohar</em>
            </h2>
            <OrnamentDivider />
            <p className="section-lead">
              Adorned in violet and gold, crowned with peacock feathers and surrounded by flowers — the beloved Gopal, flute in hand.
            </p>
          </div>
          <div data-reveal>
            <DarshanSlideshow slides={darshanSlides} />
          </div>
        </div>
      </section>

      {/* 4 ─ Entrance */}
      <section className="section mandir-showcase" aria-labelledby="mandir-entrance">
        <div className="container mandir-showcase-grid">
          <div className="mandir-door-wrap" data-reveal="image">
            <div className="img-frame arch-frame mandir-door frame-gold">
              <Image src={images.mandirEntranceDoor.src} alt={images.mandirEntranceDoor.alt} fill sizes="(max-width: 900px) 80vw, 38vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <div>
            <Eyebrow en="Temple Entrance" hi="मंदिर द्वार" className="align-start" />
            <h2 id="mandir-entrance" className="section-title">
              Shri Krishna&apos;s <em>flute</em>, the peacock&apos;s <em>grace</em>
            </h2>
            <OrnamentDivider className="is-left" />
            <div className="prose" data-reveal>
              <p>
                The mandir&apos;s cream entrance doors are carved with Shri Krishna playing the flute on one side and a peacock with sweeping feathers on the other — beneath hanging brass bells and the sign <span lang="hi" className="hi">श्री गोपाल कृष्ण मंदिर</span>.
              </p>
              <p>
                Within, a sunlit courtyard beneath a coloured-glass skylight leads to the sanctum under the words <em>Jai Shri Krishna</em>, framed by wooden galleries and devotional paintings.
              </p>
            </div>
            <div className="mandir-mini" data-reveal>
              <div className="img-frame">
                <Image src={images.courtyardMandir.src} alt={images.courtyardMandir.alt} fill sizes="220px" placeholder="blur" style={{ objectFit: "cover" }} />
              </div>
              <div className="img-frame">
                <Image src={images.courtyardSkylight.src} alt={images.courtyardSkylight.alt} fill sizes="220px" placeholder="blur" style={{ objectFit: "cover" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 ─ उत्सव */}
      <section className="section bg-peach utsav" aria-labelledby="utsav-title">
        <div className="container">
          <SectionHeading
            en="Utsav"
            hi="उत्सव"
            id="utsav-title"
            title={<>When the courtyard <em>celebrates</em></>}
            lead={<p>On festivals the mandir is dressed in torans, marigolds and lights, and devotees gather in the courtyard for darshan, bhajan and aarti.</p>}
          />
          <div className="utsav-grid">
            <figure className="utsav-a img-frame img-zoom" data-reveal="image">
              <Image src={images.mandirUtsav.src} alt={images.mandirUtsav.alt} fill sizes="(max-width: 900px) 100vw, 60vw" placeholder="blur" style={{ objectFit: "cover" }} />
              <figcaption>
                <span lang="hi" className="hi">उत्सव शृंगार</span> The mandir dressed for utsav
              </figcaption>
            </figure>
            <figure className="utsav-b img-frame img-zoom" data-reveal="image" style={{ "--delay": "0.12s" } as React.CSSProperties}>
              <Image src={images.courtyardUtsav.src} alt={images.courtyardUtsav.alt} fill sizes="(max-width: 900px) 100vw, 40vw" placeholder="blur" style={{ objectFit: "cover" }} />
              <figcaption>
                <span lang="hi" className="hi">भक्त समागम</span> Devotees in the courtyard
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 6 ─ धार्मिक आयोजन */}
      <section className="section mandir-events" aria-labelledby="events-title">
        <div className="container">
          <SectionHeading
            en="Sacred Gatherings"
            hi="धार्मिक आयोजन"
            id="events-title"
            title={<>Bhagwat Saptah, katha & <em>satsang</em></>}
            lead={<p>The premises can host religious programmes in the presence of Shree Gopal Krishna — with rooms for visiting families under the same roof.</p>}
          />
          <SacredEventsGrid events={sacred.events} />
          <div className="center" style={{ marginTop: 40 }}>
            <ShlokaBlock shloka={shlokas.bhagavatRasa} showMeaning={false} className="shloka-inline" />
            <div className="btn-row" style={{ justifyContent: "center", marginTop: 20 }} data-reveal>
              <Link href="/religious-events" className="btn btn-accent">
                Plan a religious event
              </Link>
              <Link href="/religious-events#enquiry" className="btn btn-outline">
                Send an enquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7 ─ Visitor information */}
      <section id="visitor-information" className="section bg-cream" aria-labelledby="visitor-info">
        <div className="container">
          <SectionHeading
            en="Visitor Information"
            hi="दर्शनार्थी जानकारी"
            id="visitor-info"
            title={<>Darshan & <em>Aarti</em></>}
            lead={<p>Official timings will be published here by the mandir.</p>}
          />
          <div className="timing-cards">
            {[
              { label: "Darshan Timings", hi: "दर्शन समय", value: mandir.darshanTimings, icon: "temple" as const },
              { label: "Aarti Timings", hi: "आरती समय", value: mandir.aartiTimings, icon: "lamp" as const },
              { label: "Special Events", hi: "विशेष आयोजन", value: mandir.specialEvents, icon: "sparkle" as const },
            ].map((t, i) => (
              <div key={t.label} className="timing-card card" data-reveal style={{ "--delay": `${i * 0.1}s` } as React.CSSProperties}>
                <span className="feature-icon">
                  <Icon name={t.icon} size={28} />
                </span>
                <h3>{t.label}</h3>
                <p lang="hi" className="hi">
                  {t.hi}
                </p>
                <p className="timing-value">
                  <Value v={t.value} />
                </p>
              </div>
            ))}
          </div>
          <p className="center muted-p" data-reveal>
            Staying with us? The main gate closes at <strong>{settings.timings.gateClosing}</strong> — please plan evening visits accordingly.
          </p>
        </div>
      </section>

      {/* 8 ─ Gallery */}
      <section className="section" aria-labelledby="mandir-gallery">
        <div className="container">
          <SectionHeading en="Devotional Atmosphere" hi="भक्तिमय वातावरण" id="mandir-gallery" title={<>Mandir <em>gallery</em></>} />
          <GalleryGrid items={mandirPhotos} categories={gallery.categories} showFilters={false} />
        </div>
      </section>

      {/* 9 ─ Etiquette + पत्रं पुष्पं */}
      <section className="section bg-peach" aria-labelledby="etiquette">
        <div className="container">
          <SectionHeading en="Temple Etiquette" hi="मंदिर मर्यादा" id="etiquette" title={<>With <em>respect</em> & devotion</>} />
          <ol className="etiquette">
            {mandir.etiquette.map((e, i) => (
              <li key={e.title} data-reveal style={{ "--delay": `${(i % 3) * 0.08}s` } as React.CSSProperties}>
                <span className="etiquette-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{e.title}</h3>
                <p>
                  <Value v={e.text} />
                </p>
              </li>
            ))}
          </ol>
          <div className="container-narrow" style={{ margin: "56px auto 0" }}>
            <ShlokaBlock shloka={shlokas.patramPushpam} />
          </div>
        </div>
      </section>

      {/* 10 ─ Tirth nearby */}
      <section className="section bg-jaali" aria-labelledby="mandir-tirth">
        <div className="container">
          <SectionHeading
            en="Tirth Darshan"
            hi="पंचवटी तीर्थ दर्शन"
            id="mandir-tirth"
            title={<>Around <em>Ramkund</em>, Panchavati</>}
            lead={<p>Complete your darshan at the sacred places of Panchavati, just around the Dharamshala.</p>}
          />
          <NearbyPlaces places={nearby.walk.slice(0, 4)} />
          <p className="center-link" data-reveal>
            <Link href="/location#tirth" className="btn btn-outline">
              All nearby tirth & day yatras
            </Link>
          </p>
        </div>
      </section>

      <section className="section-tight center mandir-closing" aria-label="Blessing">
        <Lotus size={64} className="gold" />
        <p className="hi-display mandir-closing-text" lang="hi">
          एक ऐसा स्थान जहाँ श्रद्धा, परंपरा और आतिथ्य साथ मिलते हैं।
        </p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <Link href="/book" className="btn btn-accent">
            Stay near the Mandir
          </Link>
          <Link href="/location" className="btn btn-outline">
            How to reach
          </Link>
        </div>
      </section>

      <JsonLd data={templeJsonLd(settings)} />
    </>
  );
}
