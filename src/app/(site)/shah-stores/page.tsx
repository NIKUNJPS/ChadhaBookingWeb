import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { images } from "@/content/images";
import { getShahStores, getShlokas, getSiteSettings } from "@/lib/cms";
import { directionsHref, telHref } from "@/lib/placeholders";
import { ContactForm } from "@/components/forms/ContactForm";
import { ShlokaBlock } from "@/components/devotional/Devotional";
import { pageMetadata, storeJsonLd } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow, JsonLd, PageHero, SectionHeading, Value } from "@/components/ui/Primitives";
import { OrnamentDivider } from "@/components/ui/Motifs";
import { StoreCategories } from "@/components/sections/Sections";

export const metadata: Metadata = pageMetadata({
  title: "Shah Stores — Groceries, Dry Fruits & General",
  description:
    "Shah Stores (शाह स्टोअर्स) — groceries, dry fruits and general items at Shree Ganeshdas Gopaldas Chadha Dharamshala, Ramkund, Panchavati, Nashik. Daan orders for the poor and needy, sidha for Brahmins and Pandits, and orders for special occasions.",
  path: "/shah-stores",
  image: images.shahStoresStorefront,
});

export default async function ShahStoresPage() {
  const [settings, store, shlokas] = await Promise.all([getSiteSettings(), getShahStores(), getShlokas()]);

  return (
    <>
      <PageHero
        image={images.frontFacade}
        position="60% 70%"
        shade="left"
        eyebrow="Within the Premises"
        eyebrowHi="परिसर में"
        titleHi={store.name.hi}
        title="Shah Stores"
        subtitle={
          <>
            <span lang="hi" className="hi store-hero-sub">{store.subtitle.hi}</span>
            <br />
            Groceries • Dry Fruits • General
          </>
        }
        crumbs={[{ name: "Shah Stores", path: "/shah-stores" }]}
      />

      {/* Storefront */}
      <section className="section bg-cream" aria-labelledby="storefront">
        <div className="container storefront">
          <div className="storefront-visual" data-reveal="image">
            <div className="storefront-awning" aria-hidden="true" />
            <div className="img-frame storefront-img">
              <Image src={images.shahStoresStorefront.src} alt={images.shahStoresStorefront.alt} fill sizes="(max-width: 900px) 100vw, 55vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <div className="storefront-text">
            <Eyebrow en="The Store" hi="दुकान" className="align-start" />
            <h2 id="storefront" className="section-title">
              Everyday essentials, <em>steps from your room</em>
            </h2>
            <OrnamentDivider className="is-left" />
            <div className="prose" data-reveal>
              {store.description.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
            <dl className="facts facts-compact" data-reveal>
              <div>
                <dt>
                  <Icon name="clock" size={20} /> Store timings
                </dt>
                <dd>
                  <Value v={store.timings} />
                </dd>
              </div>
              <div>
                <dt>
                  <Icon name="pin" size={20} /> Location
                </dt>
                <dd>Front of the Dharamshala, {settings.city}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="phone" size={20} /> Store phone
                </dt>
                <dd>
                  <a href={telHref(store.phone)}>{store.phone}</a>
                </dd>
              </div>
            </dl>
            <div className="btn-row">
              <a href={directionsHref(settings)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Visit Shah Stores
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-jaali" aria-labelledby="store-cats">
        <div className="container">
          <SectionHeading
            en="What you'll find"
            hi="क्या मिलेगा"
            id="store-cats"
            title={<>Groceries • Dry Fruits • <em>General</em></>}
            lead={<p>Product range and prices are available at the store.</p>}
          />
          <StoreCategories store={store} />
        </div>
      </section>

      {/* दान व सेवा — daan orders */}
      <section id="daan" className="section bg-wood daan" aria-labelledby="daan-title">
        <div className="divine-glow" aria-hidden="true" />
        <div className="container daan-inner">
          <SectionHeading
            en="Daan & Seva"
            hi="दान व सेवा"
            id="daan-title"
            title={<>Orders for <em>daan-punya</em></>}
            lead={<p>{store.daan.intro}</p>}
          />
          <ul className="daan-grid" role="list">
            {store.daan.purposes.map((p, i) => (
              <li key={p.key} className="daan-card" data-reveal style={{ "--delay": `${i * 0.08}s` } as React.CSSProperties}>
                <span className="daan-icon">
                  <Icon name={p.icon} size={26} />
                </span>
                <h3 lang="hi" className="hi-display">
                  {p.hi}
                </h3>
                <p className="daan-title">{p.title}</p>
                <p className="daan-desc">{p.description}</p>
              </li>
            ))}
          </ul>

          <div className="daan-how">
            <div className="daan-how-media img-frame arch-frame" data-reveal="image">
              <Image src={images.shahStoresStorefront.src} alt={images.shahStoresStorefront.alt} fill sizes="(max-width: 900px) 80vw, 30vw" placeholder="blur" style={{ objectFit: "cover" }} />
            </div>
            <div>
              <p className="eyebrow align-start">
                <span>How it works</span>
                <span className="eyebrow-sep" aria-hidden="true">✦</span>
                <span lang="hi" className="hi">प्रक्रिया</span>
              </p>
              <ol className="daan-steps">
                {store.daan.steps.map((s, i) => (
                  <li key={s.title} data-reveal style={{ "--delay": `${i * 0.1}s` } as React.CSSProperties}>
                    <span className="daan-step-num">{i + 1}</span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="daan-note">{store.daan.note}</p>
              <div className="btn-row">
                <a href="#daan-order" className="btn btn-accent">
                  Place a daan order
                </a>
                <a href={telHref(settings.contact.phone)} className="btn btn-gold-outline">
                  <Icon name="phone" size={18} /> {settings.contact.phone}
                </a>
              </div>
            </div>
          </div>

          <ShlokaBlock shloka={shlokas.sattvikDaan} tone="dark" />
        </div>
      </section>

      <section id="daan-order" className="section bg-peach" aria-labelledby="daan-order-title">
        <div className="container contact-grid">
          <div>
            <SectionHeading align="left" en="Daan Order" hi="दान हेतु ऑर्डर" id="daan-order-title" title={<>Tell us your <em>daan</em></>} />
            <p className="muted-p" data-reveal>
              Mention the items, quantity, for whom (needy families, Brahmins &amp; Pandits, or an occasion) and the date you need it. Shah Stores will contact you to confirm.
            </p>
            <ul className="tick-list" data-reveal>
              <li>
                <Icon name="check" size={20} /> <span>Ration &amp; essentials for the poor and needy</span>
              </li>
              <li>
                <Icon name="check" size={20} /> <span>Sidha &amp; dakshina items for Brahmins and Pandits</span>
              </li>
              <li>
                <Icon name="check" size={20} /> <span>Festivals, vrat and family occasions</span>
              </li>
              <li>
                <Icon name="check" size={20} /> <span>Any items, any quantity — यथाशक्ति</span>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="form-heading">
              Daan order enquiry <span lang="hi" className="hi">दान ऑर्डर</span>
            </h2>
            <p className="muted-p">Your enquiry is sent directly to the Dharamshala.</p>
            <ContactForm
              defaultTopic="Shah Stores — Daan order"
              messagePlaceholder="e.g. Sidha for 5 Pandits on 12 Oct — rice, dal, atta, ghee… / ration kits for 10 families"
            />
          </div>
        </div>
      </section>

      <section className="section-tight center" aria-label="More">
        <div className="container">
          <p className="muted-p">Staying at the Dharamshala? Shah Stores is right at the entrance, beside Shree Gopal Krishna Mandir.</p>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <Link href="/book" className="btn btn-accent">
              Book a Room
            </Link>
            <Link href="/mandir" className="btn btn-outline">
              Visit the Mandir
            </Link>
          </div>
        </div>
      </section>

      <JsonLd data={storeJsonLd(settings)} />
    </>
  );
}
