/**
 * Mandir, Shah Stores and facilities content.
 * Values in [SQUARE BRACKETS] are placeholders for official information.
 */
import type { Facility, MandirInfo, StoreInfo } from "@/types";

export const mandir: MandirInfo = {
  name: { en: "Shree Gopal Krishna Mandir", hi: "श्री गोपाल कृष्ण मंदिर" },
  introduction: [
    "Shree Gopal Krishna Mandir is located within the Dharamshala premises. Its carved entrance doors — depicting Shri Krishna with his flute beside a graceful peacock — welcome devotees and guests alike.",
    "Inside, the mandir sits at the end of a sunlit courtyard beneath a coloured-glass skylight, surrounded by wooden galleries, hanging bells and devotional artwork. It is a quiet place to pause, offer prayers and begin or end the day with Shri Krishna's darshan.",
    "Guests staying at the Dharamshala can visit the mandir without stepping outside the premises.",
  ],
  darshanTimings: "Same as the Dharamshala — until 10:00 PM",
  aartiTimings: "Morning 7:00 AM · Evening 7:00 PM",
  specialEvents: "Bhagwat Saptah, katha & utsav — enquire for dates",
  etiquette: [
    { title: "Footwear", text: "Please remove footwear before entering the mandir." },
    { title: "Silence", text: "Kindly maintain silence and a calm atmosphere for fellow devotees." },
    { title: "Modest attire", text: "Visitors are requested to dress modestly and respectfully." },
    { title: "Photography", text: "Please be mindful while taking photographs. [Add official photography policy]" },
    { title: "Offerings", text: "Please follow the guidance of the mandir for flowers and offerings. [Add details if any]" },
    { title: "Cleanliness", text: "Help us keep the mandir and courtyard clean for everyone." },
  ],
};

export const shahStores: StoreInfo = {
  name: { en: "Shah Stores", hi: "शाह स्टोअर्स" },
  subtitle: { en: "Groceries • Dry Fruits • General", hi: "किराणा • ड्रायफ्रूट्स • जनरल" },
  description: [
    "Shah Stores is located within the Dharamshala premises, at the front of the building beside the entrance to Shree Gopal Krishna Mandir.",
    "It provides convenient everyday essentials for guests and visitors — so families staying with us have groceries, dry fruits and general items close at hand.",
  ],
  categories: [
    {
      key: "groceries",
      title: "Groceries",
      hi: "किराणा",
      description: "Everyday kirana and household grocery needs.",
      icon: "basket",
    },
    {
      key: "dry-fruits",
      title: "Dry Fruits",
      hi: "ड्रायफ्रूट्स",
      description: "Dry fruits for families, travellers and visitors.",
      icon: "almond",
    },
    {
      key: "general",
      title: "General Items",
      hi: "जनरल",
      description: "General store items for travellers and families.",
      icon: "box",
    },
    {
      key: "essentials",
      title: "Daily Essentials",
      hi: "दैनिक आवश्यकताएँ",
      description: "Convenient daily-use essentials during your stay.",
      icon: "sparkle",
    },
  ],
  timings: "5:00 AM – 10:00 PM",
  phone: "+91 98224 19165",
  daan: {
    intro:
      "Shah Stores takes orders for daan — for the poor and needy, for Brahmins and Pandits, and for special occasions. Choose the items and quantity as per your wish and devotion (यथाशक्ति), and the store prepares your order.",
    purposes: [
      {
        key: "garib",
        title: "For the poor & needy",
        hi: "गरीब व जरूरतमंदों हेतु",
        description: "Ration and essentials packed for families in need — annadaan as per your wish.",
        icon: "basket",
      },
      {
        key: "brahmin",
        title: "Sidha for Brahmins & Pandits",
        hi: "ब्राह्मण व पंडितजी हेतु सीधा",
        description: "Sidha and dakshina items prepared for Brahmins and Pandits after pooja, katha or vidhi.",
        icon: "temple",
      },
      {
        key: "occasion",
        title: "For special occasions",
        hi: "विशेष अवसरों हेतु",
        description: "Orders for festivals, vrat, family ceremonies and other auspicious occasions.",
        icon: "sparkle",
      },
      {
        key: "yathashakti",
        title: "As per your wish",
        hi: "यथाशक्ति दान-पुण्य",
        description: "Any items, any quantity — the daan is entirely as per the donor's wish.",
        icon: "leaf",
      },
    ],
    steps: [
      { title: "Tell us your daan", text: "Visit the store, call, or send an enquiry with the items, quantity and for whom." },
      { title: "We prepare the order", text: "Shah Stores packs your order — groceries, dry fruits and essentials." },
      { title: "Offer your daan", text: "Donate it personally, or speak to the store about how the daan can be arranged." },
    ],
    note: "Orders can be placed while staying at the Dharamshala or as a visitor.",
  },
};

/**
 * Facility management. Only `confirmed: true` items are shown publicly.
 * Unconfirmed items are listed so the owner can simply switch them on once verified.
 */
export const facilities: Facility[] = [
  { key: "rooms", title: "11 Guest Rooms", hi: "11 अतिथि कक्ष", description: "Clean, simple rooms — each comfortable for a whole family.", icon: "bed", confirmed: true },
  { key: "bunk", title: "Bunk Beds with Lockers", hi: "लॉकर सहित बंक बेड", description: "Individual beds with a personal locker — ideal for pilgrims and groups.", icon: "shield", confirmed: true },
  { key: "mandir", title: "Shree Gopal Krishna Mandir", hi: "श्री गोपाल कृष्ण मंदिर", description: "A mandir within the premises for darshan and prayer.", icon: "temple", confirmed: true },
  { key: "store", title: "Shah Stores", hi: "शाह स्टोअर्स", description: "Groceries, dry fruits, general items — and daan orders.", icon: "store", confirmed: true },
  { key: "architecture", title: "Traditional Architecture", hi: "पारंपरिक वास्तुकला", description: "Wooden beams, carved jaali and heritage detailing.", icon: "arch", confirmed: true },
  { key: "seating", title: "Guest Seating", hi: "बैठने की व्यवस्था", description: "Seating in rooms and common areas.", icon: "chair", confirmed: true },
  { key: "balconies", title: "Balconies", hi: "बालकनी", description: "Airy balconies with carved wooden jaali.", icon: "balcony", confirmed: true },
  { key: "courtyard", title: "Courtyard & Passages", hi: "आँगन व गलियारे", description: "A skylit courtyard and wide, calm passages.", icon: "courtyard", confirmed: true },
  { key: "fans", title: "Ceiling Fans", hi: "सीलिंग पंखे", description: "Ceiling fans in guest rooms.", icon: "fan", confirmed: true },
  { key: "bathrooms", title: "Attached Bathrooms", hi: "संलग्न स्नानघर", description: "Every room has its own attached bathroom.", icon: "bath", confirmed: true },

  // ── Not confirmed — do NOT switch on until verified by the owner ──
  { key: "wifi", title: "Wi-Fi", description: "", icon: "sparkle", confirmed: false },
  { key: "ac", title: "Air Conditioning", description: "", icon: "fan", confirmed: false },
  { key: "parking", title: "Parking", description: "", icon: "gate", confirmed: false },
  { key: "hot-water", title: "Hot Water", description: "", icon: "bath", confirmed: false },
  { key: "lift", title: "Lift", description: "", icon: "arch", confirmed: false },
  { key: "laundry", title: "Laundry", description: "", icon: "sparkle", confirmed: false },
  { key: "room-service", title: "Room Service", description: "", icon: "bed", confirmed: false },
  { key: "restaurant", title: "Restaurant / Bhojanalaya", description: "", icon: "store", confirmed: false },
  { key: "reception", title: "24/7 Reception", description: "", icon: "clock", confirmed: false },
];
