import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { getFaqs, getSacredEvents, getShlokas, getSiteSettings } from "@/lib/cms";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { Faq, JsonLd, PageHero, Particles, SectionHeading, Value } from "@/components/ui/Primitives";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { ContactForm } from "@/components/forms/ContactForm";
import { SacredEventsGrid, ShlokaBlock } from "@/components/devotional/Devotional";

export const metadata: Metadata = pageMetadata({
  title: "Bhagwat Saptah & Religious Events",
  description:
    "Organise Shrimad Bhagwat Katha Saptah, Ram Katha, Gita Path, Bhajan Sandhya, Satyanarayan Katha and satsang at Shree Ganeshdas Gopaldas Chadha Dharamshala, near Ramkund, Panchavati, Nashik — with Shree Gopal Krishna Mandir and guest rooms in the same premises.",
  path: "/religious-events",
  image: images.courtyardUtsav,
});

export default async function ReligiousEventsPage() {
  const [settings, { events, info }, shlokas, faqs] = await Promise.all([
    getSiteSettings(),
    getSacredEvents(),
    getShlokas(),
    getFaqs(),
  ]);
  const eventFaqs = faqs.filter((f) => /Bhagwat|located|timings|gate|rooms does/i.test(f.q));

  return (
    <>
      <PageHero
        image={images.courtyardUtsav}
        position="50% 55%"
        shade="left"
        eyebrow="Sacred Gatherings"
        eyebrowHi="धार्मिक आयोजन"
        titleHi="धार्मिक आयोजन"
        title="Bhagwat Saptah, Katha & Satsang"
        subtitle={`In the presence of Shree Gopal Krishna, near Ramkund in Panchavati — the sacred land of Shri Ram's vanvas.`}
        crumbs={[{ name: "Religious Events", path: "/religious-events" }]}
      >
        <div className="btn-row">
          <a href="#enquiry" className="btn btn-accent">
            Send an enquiry
          </a>
          <a href="#programmes" className="btn btn-light">
            Programmes
          </a>
        </div>
      </PageHero>

      {/* Bhagavata verse */}
      <section className="section bg-wood events-verse" aria-label="Shrimad Bhagwat">
        <Particles count={16} />
        <div className="divine-glow" aria-hidden="true" />
        <div className="container container-narrow center" style={{ position: "relative", zIndex: 1 }}>
          <ShlokaBlock shloka={shlokas.bhagavatRasa} tone="dark" />
        </div>
      </section>

      {/* Programmes */}
      <section id="programmes" className="section bg-jaali" aria-labelledby="programmes-title">
        <div className="container">
          <SectionHeading
            en="Programmes"
            hi="आयोजन"
            id="programmes-title"
            title={<>Gatherings that can be <em>held here</em></>}
            lead={<p>From a seven-day Bhagwat Katha to an evening of bhajan — the premises offer a devotional setting for family and community programmes.</p>}
          />
          <SacredEventsGrid events={events} />
        </div>
      </section>

      {/* Why here */}
      <section className="section" aria-labelledby="why-title">
        <div className="container split">
          <div className="events-collage" data-reveal="image">
            <div className="img-frame arch-frame events-collage-a">
              <Image src={images.murtiDarshan.src} alt={images.murtiDarshan.alt} fill sizes="(max-width: 900px) 60vw, 26vw" placeholder="blur" style={{ objectFit: "cover", objectPosition: "50% 25%" }} />
            </div>
            <div className="img-frame events-collage-b">
              <Image src={images.mandirUtsav.src} alt={images.mandirUtsav.alt} fill sizes="(max-width: 900px) 50vw, 22vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <div>
            <SectionHeading align="left" en="Why here" hi="यहीं क्यों" id="why-title" title={<>Katha, darshan & stay — <em>under one roof</em></>} />
            <ul className="why-list" data-reveal>
              <li>
                <span className="feature-icon"><Icon name="temple" size={24} /></span>
                <div>
                  <strong>In the presence of Shree Gopal Krishna</strong>
                  <p>The mandir is within the premises — begin and end each day of the katha with darshan.</p>
                </div>
              </li>
              <li>
                <span className="feature-icon"><Icon name="pin" size={24} /></span>
                <div>
                  <strong>In holy Panchavati, near Ramkund</strong>
                  <p>Kalaram Mandir, Kapaleshwar Mahadev, Sita Gufa and the Godavari ghats are close by.</p>
                </div>
              </li>
              <li>
                <span className="feature-icon"><Icon name="bed" size={24} /></span>
                <div>
                  <strong>{settings.totalRooms} rooms for visiting families</strong>
                  <p>{info.stay}</p>
                </div>
              </li>
              <li>
                <span className="feature-icon"><Icon name="store" size={24} /></span>
                <div>
                  <strong>Shah Stores within the premises</strong>
                  <p>Groceries, dry fruits and daily essentials close at hand.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Enquiry */}
      <section id="enquiry" className="section bg-peach" aria-labelledby="enquiry-title">
        <div className="container contact-grid">
          <div>
            <SectionHeading align="left" en="Enquiry" hi="आयोजन हेतु संपर्क" id="enquiry-title" title={<>Plan your <em>programme</em></>} />
            <p className="muted-p" data-reveal>
              Share the programme, your preferred dates and the expected number of devotees. {info.booking}
            </p>
            <dl className="facts" data-reveal>
              <div>
                <dt>
                  <Icon name="users" size={20} /> Capacity
                </dt>
                <dd>
                  <Value v={info.capacity} />
                </dd>
              </div>
              <div>
                <dt>
                  <Icon name="info" size={20} /> Charges
                </dt>
                <dd>
                  <Value v={info.charges} />
                </dd>
              </div>
              <div>
                <dt>
                  <Icon name="bed" size={20} /> Stay for devotees
                </dt>
                <dd>
                  <Link href="/book">Request rooms</Link> — subject to availability
                </dd>
              </div>
            </dl>
            <div style={{ marginTop: 24 }} data-reveal>
              <GuestNotice timings={settings.timings} variant="compact" />
            </div>
          </div>
          <div>
            <h2 className="form-heading">
              Event enquiry <span lang="hi" className="hi">आयोजन पूछताछ</span>
            </h2>
            <p className="muted-p">The Dharamshala will contact you to discuss dates and arrangements.</p>
            <ContactForm
              defaultTopic="Religious event / Katha"
              messagePlaceholder="e.g. Shrimad Bhagwat Katha Saptah, preferred dates, number of devotees, rooms required…"
            />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="events-faq">
        <div className="container container-narrow">
          <SectionHeading en="Questions" hi="प्रश्न" id="events-faq" title="Good to know" />
          <Faq items={eventFaqs} />
          <div style={{ marginTop: 48 }}>
            <ShlokaBlock shloka={shlokas.yatraYogeshvara} />
          </div>
        </div>
      </section>

      <JsonLd data={faqJsonLd(eventFaqs)} />
    </>
  );
}
