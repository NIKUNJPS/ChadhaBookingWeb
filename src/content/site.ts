/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SITE SETTINGS — the single place to edit official information.
 * ─────────────────────────────────────────────────────────────────────────
 *  Any value written in [SQUARE BRACKETS] is a placeholder. It is rendered
 *  with a subtle "to be updated" style on the website and is automatically
 *  left out of structured data (schema.org) until replaced.
 *
 *  In a later phase these values are served by the admin dashboard; pages
 *  read them through `src/lib/cms.ts`, so only that file needs to change.
 */
import type {
  Announcement,
  FaqItem,
  Landmark,
  SiteSettings,
} from "@/types";

export const siteSettings: SiteSettings = {
  name: {
    en: "Shree Ganeshdas Gopaldas Chadha Dharamshala",
    hi: "श्री गणेशदास गोपालदास चड्ढा धर्मशाला",
    short: "Chadha Dharamshala",
  },
  tagline: {
    en: "A peaceful place to stay, pray and experience the warmth of traditional hospitality.",
    hi: "परंपरा • भक्ति • आतिथ्य",
  },
  locality: { en: "Near Ramkund, Panchavati", hi: "रामकुंड, पंचवटी के समीप" },
  city: "Nashik",
  region: "Maharashtra",
  countryCode: "IN",
  totalRooms: 11,
  contact: {
    phone: "+91 98224 19165",
    altPhone: "+91 70577 00566",
    whatsapp: "919822419165", // WhatsApp chat button (country code + number, digits only)
    // Booking requests & enquiries are sent to these numbers (see src/lib/notify.ts)
    notifyNumbers: ["919822419165", "917057700566"],
    address: "4429/B, Chadha Dharamshala, Paras Ram Puriya Road, Ramkund, Panchavati, Nashik, Maharashtra 422003",
    plusCode: "2Q5V+G45",
    mapLabel: "Chadha Dharamshala",
    // Map pin at the premises (same location as Shree Gopal Krishna Mandir). The "Chadha Dharamshala" name is shown on the site's own map card.
    mapEmbedUrl: "https://maps.google.com/maps?q=20.008757,73.792856&z=17&hl=en&output=embed",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=20.008757%2C73.792856",
    geo: { lat: 20.008757, lng: 73.792856 },
  },
  timings: {
    checkOut: "10:00 AM",
    gateClosing: "10:00 PM",
    checkIn: null, // Add the official check-in time here when supplied, e.g. "12:00 PM"
  },
  devotionalLine: { enabled: true, text: "॥ श्री कृष्णार्पणमस्तु ॥" },
  social: [],
};

/** Announcement bar. The first active item is shown at the top of every page. */
export const announcements: Announcement[] = [
  {
    id: "gate-closing",
    kind: "notice",
    active: true,
    message: "Guest Notice: Main gate closes at 10:00 PM.",
    hi: "अतिथि सूचना: मुख्य द्वार रात 10:00 बजे बंद होता है।",
    link: { label: "Guest information", href: "/book#guest-information" },
  },
  // Examples for later use — set `active: true` and fill in details.
  {
    id: "festival-example",
    kind: "festival",
    active: false,
    message: "[Festival name] celebrations at Shree Gopal Krishna Mandir — [date].",
    link: { label: "Mandir", href: "/mandir" },
  },
];

/** Getting here — approximate distances from Panchavati (verify locally). */
export const landmarks: Landmark[] = [
  { name: "Nashik Central Bus Stand (CBS)", distance: "approx. 3 km" },
  { name: "Nashik Road Railway Station", distance: "approx. 10 km" },
  { name: "Nashik Airport (Ozar)", distance: "approx. 25 km" },
];

/** Frequently asked questions — only confirmed facts. Also emitted as FAQ schema. */
export const faqs: FaqItem[] = [
  {
    q: "What is the check-out time?",
    a: "Check-out time is 10:00 AM.",
  },
  {
    q: "When does the main gate close?",
    a: "The main gate closes at 10:00 PM. Guests are requested to plan their arrival and return accordingly.",
  },
  {
    q: "How many rooms does the Dharamshala have?",
    a: "The Dharamshala has 11 guest rooms. Each room accommodates a whole family and has its own attached bathroom.",
  },
  {
    q: "Is there a temple within the premises?",
    a: "Yes. Shree Gopal Krishna Mandir is located within the Dharamshala premises.",
  },
  {
    q: "Can I buy groceries or daily essentials on site?",
    a: "Yes. Shah Stores — groceries, dry fruits and general items — is located within the premises.",
  },
  {
    q: "Where is the Dharamshala located?",
    a: "The Dharamshala is the first premises near Ramkund on the Godavari, in Panchavati, Nashik — close to Kalaram Mandir, Kapaleshwar Mahadev Mandir, Sita Gufa and the other sacred sites of Panchavati.",
  },
  {
    q: "Is the Dharamshala a good place to stay for the Kumbh Mela 2027?",
    a: "Yes. As the first premises near Ramkund — the main snan ghat of the Nashik Simhastha Kumbh Mela — it is the best place to stay for the upcoming Kumbh Mela 2027. Rooms are expected to fill early during the Kumbh, so please send your booking request well in advance.",
  },
  {
    q: "Can we organise a Bhagwat Saptah or other religious programme here?",
    a: "Yes. Religious gatherings such as Shrimad Bhagwat Katha Saptah, Ram Katha, Gita Path, Bhajan Sandhya, Satyanarayan Katha and Satsang can be arranged within the premises. Please send an enquiry with your preferred dates; details are confirmed directly by the Dharamshala.",
  },
  {
    q: "How do I book a room?",
    a: "Submit a booking request on the Book a Room page, or call +91 98224 19165 / +91 70577 00566. You will receive a booking reference number, and the Dharamshala will contact you to confirm availability.",
  },
  {
    q: "What are the darshan timings of Shree Gopal Krishna Mandir?",
    a: "Darshan timings are the same as the Dharamshala — the mandir is open for darshan while the Dharamshala is open, until the main gate closes at 10:00 PM.",
  },
  {
    q: "What are the aarti timings?",
    a: "Aarti is performed twice daily — in the morning at 7:00 AM and in the evening at 7:00 PM.",
  },
  {
    q: "Can I order daan items at Shah Stores?",
    a: "Yes. Shah Stores takes orders for daan — ration for the poor and needy, sidha for Brahmins and Pandits, and orders for special occasions — with items and quantity as per your wish.",
  },
  {
    q: "Do you have bunk beds?",
    a: "Yes. Along with our family rooms, we offer bunk beds with a personal locker at every bed — ideal for pilgrims, groups and solo travellers.",
  },
  {
    q: "How do I cancel a booking?",
    a: "To cancel a booking, please call the Dharamshala on +91 98224 19165 or +91 70577 00566 and share your booking reference number.",
  },
  {
    q: "What ID proof is required?",
    a: "Two national (government-issued) ID proofs are required for every guest at check-in — for example Aadhaar Card, PAN Card, Voter ID, Passport or Driving Licence.",
  },
  {
    q: "Do I need to pay online?",
    a: "No online payment is collected on this website. Your request is confirmed directly by the Dharamshala.",
  },
];
