import Link from "next/link";
import type { SiteSettings } from "@/types";
import { mainNav } from "@/lib/navigation";
import { directionsHref, phoneHref, telHref, whatsappHref } from "@/lib/placeholders";
import { Emblem, Lotus } from "@/components/ui/Motifs";
import { Icon } from "@/components/ui/Icon";
import { developer } from "@/lib/credits";
import { Value } from "@/components/ui/Primitives";

export function Footer({ settings }: { settings: SiteSettings }) {
  const { contact, timings } = settings;
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="footer-border" aria-hidden="true" />
      <div className="container footer-top">
        <div className="footer-brand">
          <span className="footer-emblem">
            <Emblem size={54} title="Emblem of Shree Ganeshdas Gopaldas Chadha Dharamshala" />
          </span>
          <p className="footer-name-hi hi-display" lang="hi">
            {settings.name.hi}
          </p>
          <p className="footer-name-en">{settings.name.en}</p>
          <p className="footer-about">
            A peaceful place to stay in Panchavati, {settings.city} — near Ramkund, with Shree Gopal Krishna Mandir and Shah Stores within the premises.
          </p>
          {settings.devotionalLine.enabled ? (
            <p className="footer-devotional hi-display" lang="hi">
              {settings.devotionalLine.text}
            </p>
          ) : null}
        </div>

        <nav className="footer-col" aria-label="Footer">
          <h2 className="footer-heading">Explore</h2>
          <ul className="footer-links">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/religious-events">Religious Events</Link>
            </li>
            <li>
              <Link href="/book">Book a Room</Link>
            </li>
          </ul>
        </nav>

        <div className="footer-col">
          <h2 className="footer-heading">Important Information</h2>
          <dl className="footer-timings">
            <div>
              <dt>
                <Icon name="clock" size={18} /> Check-out
              </dt>
              <dd>{timings.checkOut}</dd>
            </div>
            <div>
              <dt>
                <Icon name="gate" size={18} /> Gate closing
              </dt>
              <dd>{timings.gateClosing}</dd>
            </div>
            {timings.checkIn ? (
              <div>
                <dt>
                  <Icon name="calendar" size={18} /> Check-in
                </dt>
                <dd>{timings.checkIn}</dd>
              </div>
            ) : null}
          </dl>
          <p className="footer-small">Guests are requested to plan their arrival and return accordingly.</p>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-contact">
            <li>
              <Icon name="pin" size={18} />
              <span>{contact.address}</span>
            </li>
            <li>
              <Icon name="phone" size={18} />
              <span className="footer-phones">
                <a href={telHref(contact.phone)}>{contact.phone}</a>
                {contact.altPhone ? <a href={telHref(contact.altPhone)}>{contact.altPhone}</a> : null}
              </span>
            </li>
          </ul>
          <div className="footer-cta-row">
            <a className="btn btn-gold-outline btn-sm" href={whatsappHref(contact)}>
              <Icon name="whatsapp" size={18} /> WhatsApp
            </a>
            <a className="btn btn-gold-outline btn-sm" href={directionsHref(settings)} target="_blank" rel="noopener noreferrer">
              <Icon name="pin" size={18} /> Directions
            </a>
          </div>
        </div>
      </div>

      <div className="footer-lotus" aria-hidden="true">
        <Lotus size={60} />
      </div>

      <div className="container footer-bottom">
        <p>© {year} Shree Ganeshdas Gopaldas Chadha Dharamshala. All rights reserved.</p>
        <a className="footer-credit" href={developer.url} target="_blank" rel="noopener">
          Developed by <strong>{developer.name}</strong>
        </a>
        <ul>
          <li>
            <Link href="/privacy-policy">Privacy Policy</Link>
          </li>
          <li>
            <Link href="/terms">Terms &amp; Conditions</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}

export function MobileActionBar({ settings }: { settings: SiteSettings }) {
  return (
    <nav className="mobile-bar" aria-label="Quick actions">
      <a href={phoneHref(settings.contact)}>
        <Icon name="phone" size={22} />
        <span>Call</span>
      </a>
      <a href={whatsappHref(settings.contact, "Namaste, I would like to enquire about a room.")}>
        <Icon name="whatsapp" size={22} />
        <span>WhatsApp</span>
      </a>
      <Link href="/book" className="mobile-bar-book">
        <Icon name="calendar" size={22} />
        <span>Book Room</span>
      </Link>
    </nav>
  );
}
