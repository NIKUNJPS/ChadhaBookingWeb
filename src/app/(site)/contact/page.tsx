import type { Metadata } from "next";
import { images } from "@/content/images";
import { getSiteSettings } from "@/lib/cms";
import { directionsHref, hasWhatsapp, telHref, whatsappHref } from "@/lib/placeholders";
import { pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/Icon";
import { PageHero, SectionHeading, Value } from "@/components/ui/Primitives";
import { GuestNotice } from "@/components/ui/GuestNotice";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = pageMetadata({
  title: "Contact & Room Booking Phone Number",
  description:
    "Contact Shree Ganeshdas Gopaldas Chadha Dharamshala, Ramkund, Panchavati, Nashik — call +91 98224 19165 / +91 70577 00566, WhatsApp, address and map.",
  path: "/contact",
  image: images.frontFacade,
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const { contact } = settings;
  const wa = hasWhatsapp(contact);

  return (
    <>
      <PageHero
        image={images.passage}
        position="50% 35%"
        eyebrow="Contact Us"
        eyebrowHi="संपर्क करें"
        title="We would be glad to hear from you"
        subtitle="For room enquiries, directions or anything else — call, WhatsApp or send us a message."
        crumbs={[{ name: "Contact", path: "/contact" }]}
      />
      <section className="section bg-jaali" aria-labelledby="contact-title">
        <div className="container contact-grid">
          <div>
            <SectionHeading align="left" en="Get in touch" hi="संपर्क" id="contact-title" title="Contact information" />
            <ul className="contact-cards" data-reveal>
              <li className="card">
                <span className="feature-icon">
                  <Icon name="phone" size={26} />
                </span>
                <div>
                  <span className="contact-label">Phone</span>
                  <a href={telHref(contact.phone)}>{contact.phone}</a>
                  {contact.altPhone ? <a href={telHref(contact.altPhone)}>{contact.altPhone}</a> : null}
                </div>
              </li>
              <li className="card">
                <span className="feature-icon">
                  <Icon name="pin" size={26} />
                </span>
                <div>
                  <span className="contact-label">Address</span>
                  <span>
                    {contact.address}
                  </span>
                  <a className="text-link" href={directionsHref(settings)} target="_blank" rel="noopener noreferrer">
                    Get directions
                  </a>
                </div>
              </li>
            </ul>

            <div id="whatsapp" className="whatsapp-card card" data-reveal>
              <span className="whatsapp-icon">
                <Icon name="whatsapp" size={30} />
              </span>
              <div>
                <h3>Chat on WhatsApp</h3>
                <p>{wa ? "Message us for quick room enquiries." : <Value v="[ADD OFFICIAL WHATSAPP NUMBER]" />}</p>
              </div>
              {wa ? (
                <a className="btn btn-primary" href={whatsappHref(contact, "Namaste, I would like to enquire about a room.")} target="_blank" rel="noopener noreferrer">
                  WhatsApp Us
                </a>
              ) : (
                <a className="btn btn-primary" href="#contact-form-title">
                  Message Us
                </a>
              )}
            </div>

            <div data-reveal style={{ marginTop: 24 }}>
              <GuestNotice timings={settings.timings} variant="compact" />
            </div>
          </div>

          <div>
            <h2 id="contact-form-title" className="form-heading">
              Send us a message <span lang="hi" className="hi">संदेश भेजें</span>
            </h2>
            <p className="muted-p">For room bookings, please use the booking form — you will receive a reference number instantly.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
