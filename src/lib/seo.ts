import type { Metadata } from "next";
import type { FaqItem, SiteSettings } from "@/types";
import { images } from "@/content/images";
import { official } from "./placeholders";
import { absoluteUrl } from "./site-url";

export const DEFAULT_TITLE = "Chadha Dharamshala Nashik | First Premises near Ramkund, Panchavati";
export const DEFAULT_DESCRIPTION =
  "Shree Ganeshdas Gopaldas Chadha Dharamshala — the first premises near Ramkund, Panchavati, Nashik and the best place to stay for the upcoming Simhastha Kumbh Mela 2027. 11 family rooms with attached bathrooms, bunk beds with lockers, Shree Gopal Krishna Mandir and Shah Stores within the premises. Close to Kalaram Mandir and the Godavari ghats.";

const ogImageFor = (img: { src: { src: string; width: number; height: number } | string; alt: string }) =>
  typeof img.src === "string"
    ? { url: img.src, alt: img.alt }
    : { url: img.src.src, width: img.src.width, height: img.src.height, alt: img.alt };

export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = images.frontFacade,
  noIndex = false,
}: {
  title?: string;
  description?: string;
  path: string;
  image?: { src: { src: string; width: number; height: number } | string; alt: string };
  noIndex?: boolean;
}): Metadata {
  const fullTitle = title ? `${title} | Chadha Dharamshala, Nashik` : DEFAULT_TITLE;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Shree Ganeshdas Gopaldas Chadha Dharamshala",
      title: fullTitle,
      description,
      url: path,
      images: [ogImageFor(image)],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImageFor(image).url] },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}

/* ------------------------------ JSON-LD ------------------------------ */

const imgUrl = (img: { src: { src: string } | string }) =>
  absoluteUrl(typeof img.src === "string" ? img.src : img.src.src);

function postalAddress(s: SiteSettings) {
  return {
    "@type": "PostalAddress",
    streetAddress: "4429/B, Chadha Dharamshala, Paras Ram Puriya Road, Ramkund, Panchavati",
    postalCode: "422003",
    addressLocality: s.city,
    addressRegion: s.region,
    addressCountry: s.countryCode,
  };
}

/** Organization + LodgingBusiness graph for the whole site. */
export function siteJsonLd(s: SiteSettings) {
  const id = absoluteUrl("/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${id}#organization`,
        name: s.name.en,
        alternateName: s.name.hi,
        url: id,
        logo: absoluteUrl("/icon-512.png"),
        telephone: official(s.contact.phone),
        contactPoint: [s.contact.phone, s.contact.altPhone].filter(Boolean).map((t) => ({ "@type": "ContactPoint", telephone: t, contactType: "reservations", areaServed: "IN", availableLanguage: ["Hindi", "Marathi", "English"] })),
        address: postalAddress(s),
      },
      {
        "@type": ["LodgingBusiness", "LocalBusiness"],
        "@id": `${id}#lodging`,
        name: s.name.en,
        alternateName: s.name.hi,
        description: DEFAULT_DESCRIPTION,
        url: id,
        image: [
          imgUrl(images.frontFacade),
          imgUrl(images.exteriorFacade),
          imgUrl(images.guestRoom),
          imgUrl(images.guestRoomPanorama),
          imgUrl(images.bathroom),
          imgUrl(images.balcony),
          imgUrl(images.passage),
        ],
        telephone: official(s.contact.phone),
        address: postalAddress(s),
        geo: s.contact.geo
          ? { "@type": "GeoCoordinates", latitude: s.contact.geo.lat, longitude: s.contact.geo.lng }
          : undefined,
        hasMap: s.contact.directionsUrl,
        areaServed: ["Panchavati", "Ramkund", "Nashik"],
        keywords: "dharamshala near me, hotel near Ramkund, rooms near Kalaram Mandir, Kumbh Mela 2027 stay Nashik",
        numberOfRooms: s.totalRooms,
        checkoutTime: "10:00",
        checkinTime: official(s.timings.checkIn ?? undefined),
        parentOrganization: { "@id": `${id}#organization` },
        amenityFeature: [
          { "@type": "LocationFeatureSpecification", name: "Shree Gopal Krishna Mandir within the premises", value: true },
          { "@type": "LocationFeatureSpecification", name: "Shah Stores (groceries, dry fruits, general) within the premises", value: true },
          { "@type": "LocationFeatureSpecification", name: "Ceiling fans in rooms", value: true },
        ],
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function faqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function templeJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "HinduTemple",
    name: "Shree Gopal Krishna Mandir",
    alternateName: "श्री गोपाल कृष्ण मंदिर",
    url: absoluteUrl("/mandir"),
    image: [imgUrl(images.murtiDarshan), imgUrl(images.mandirEntranceDoor), imgUrl(images.courtyardMandir)],
    address: postalAddress(s),
    containedInPlace: { "@id": `${absoluteUrl("/")}#lodging` },
  };
}

export function storeJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "GroceryStore",
    name: "Shah Stores",
    alternateName: "शाह स्टोअर्स",
    description: "Groceries, dry fruits and general items within the premises of Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik.",
    url: absoluteUrl("/shah-stores"),
    image: imgUrl(images.shahStoresStorefront),
    address: postalAddress(s),
    containedInPlace: { "@id": `${absoluteUrl("/")}#lodging` },
  };
}
