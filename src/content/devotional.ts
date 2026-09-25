/**
 * Devotional content: Sanskrit verses, religious gatherings that can be held at the premises,
 * and the sacred places of Panchavati & Nashik near the Dharamshala.
 *
 * Distances are APPROXIMATE road distances from Ramkund, Panchavati, given only as a guide.
 * Please verify locally and adjust if needed.
 */
import type { IconName } from "@/types";

/* ------------------------------------------------------------------ */
/* Sanskrit verses (श्लोक) — each with source and a simple meaning     */
/* ------------------------------------------------------------------ */

export interface Shloka {
  lines: string[];
  source: string;
  meaningHi: string;
  meaningEn: string;
}

export const shlokas = {
  /** Śrīmad Bhāgavatam — the prayer to Śrī Kṛṣṇa as Govinda */
  krishnaVandana: {
    lines: ["कृष्णाय वासुदेवाय हरये परमात्मने।", "प्रणतक्लेशनाशाय गोविन्दाय नमो नमः॥"],
    source: "श्रीमद्भागवत महापुराण",
    meaningHi: "वसुदेवनन्दन, हरि, परमात्मा श्रीकृष्ण को — जो शरणागतों के क्लेश हरते हैं — उन गोविन्द को बारम्बार नमस्कार।",
    meaningEn: "Salutations again and again to Śrī Kṛṣṇa — son of Vasudeva, Hari, the Supreme Self — Govinda, who removes the sorrows of all who bow to Him.",
  },
  /** Śrīmad Bhāgavatam 1.1.3 — on the sweetness of the Bhāgavata */
  bhagavatRasa: {
    lines: ["निगमकल्पतरोर्गलितं फलं शुकमुखादमृतद्रवसंयुतम्।", "पिबत भागवतं रसमालयं मुहुरहो रसिका भुवि भावुकाः॥"],
    source: "श्रीमद्भागवत १.१.३",
    meaningHi: "वेदरूपी कल्पवृक्ष का यह पका हुआ फल, श्री शुकदेवजी के मुख से अमृतरस से युक्त होकर प्रकट हुआ है — हे रसिक भक्तों, इस भागवत-रस का बार-बार पान करो।",
    meaningEn: "The Bhāgavata is the ripened fruit of the wish-fulfilling tree of the Vedas, made nectar-sweet by the lips of Śrī Śukadeva — O devotees, drink of its essence again and again.",
  },
  /** Bhagavad Gītā 9.26 — on offering with devotion */
  patramPushpam: {
    lines: ["पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति।", "तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥"],
    source: "श्रीमद्भगवद्गीता ९.२६",
    meaningHi: "जो भक्त प्रेम से मुझे पत्र, पुष्प, फल या जल अर्पित करता है, उस शुद्ध हृदय वाले भक्त की वह भक्तिपूर्वक दी गई भेंट मैं स्वीकार करता हूँ।",
    meaningEn: "Whoever offers Me with devotion a leaf, a flower, a fruit or water — that loving offering of a pure heart, I accept.",
  },
  /** Bhagavad Gītā 18.78 — the closing verse */
  yatraYogeshvara: {
    lines: ["यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः।", "तत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम॥"],
    source: "श्रीमद्भगवद्गीता १८.७८",
    meaningHi: "जहाँ योगेश्वर श्रीकृष्ण हैं और जहाँ धनुर्धर अर्जुन हैं, वहीं श्री, विजय, ऐश्वर्य और अटल नीति है।",
    meaningEn: "Wherever there is Kṛṣṇa, the Lord of Yoga, and Arjuna the archer — there abide prosperity, victory, well-being and steadfast righteousness.",
  },
  /** Bhagavad Gītā 17.20 — sāttvika dāna */
  sattvikDaan: {
    lines: ["दातव्यमिति यद्दानं दीयतेऽनुपकारिणे।", "देशे काले च पात्रे च तद्दानं सात्त्विकं स्मृतम्॥"],
    source: "श्रीमद्भगवद्गीता १७.२०",
    meaningHi: "जो दान कर्तव्य समझकर, बिना किसी प्रत्युपकार की आशा के, उचित स्थान, उचित समय और योग्य पात्र को दिया जाता है — वही सात्त्विक दान कहलाता है।",
    meaningEn: "A gift given as a duty, without expecting anything in return, at the right place and time and to a worthy recipient — that is called sāttvika (pure) charity.",
  },
  /** Taittirīya Upaniṣad 1.11.2 — the ideal of hospitality */
  atithiDevo: {
    lines: ["मातृदेवो भव। पितृदेवो भव।", "आचार्यदेवो भव। अतिथिदेवो भव॥"],
    source: "तैत्तिरीय उपनिषद् १.११.२",
    meaningHi: "माता, पिता, गुरु और अतिथि — इन्हें देवता के समान मानो।",
    meaningEn: "Revere your mother, your father, your teacher — and your guest — as the Divine.",
  },
} satisfies Record<string, Shloka>;

/* ------------------------------------------------------------------ */
/* धार्मिक आयोजन — religious gatherings that can be held at the premises */
/* ------------------------------------------------------------------ */

export interface SacredEvent {
  key: string;
  title: string;
  hi: string;
  description: string;
  icon: IconName;
}

export const sacredEvents: SacredEvent[] = [
  {
    key: "bhagwat-saptah",
    title: "Shrimad Bhagwat Katha Saptah",
    hi: "श्रीमद्भागवत कथा सप्ताह",
    description: "Seven days of Bhagwat Katha — the leelas of Shri Krishna recited in the presence of Shree Gopal Krishna.",
    icon: "temple",
  },
  {
    key: "ram-katha",
    title: "Ram Katha & Ramayan Path",
    hi: "रामकथा व रामायण पाठ",
    description: "Katha and path of the Ramayan and Ramcharitmanas, in Panchavati where Shri Ram once dwelt.",
    icon: "sparkle",
  },
  {
    key: "gita-path",
    title: "Gita Path & Pravachan",
    hi: "गीता पाठ व प्रवचन",
    description: "Recitation and discourse on the Shrimad Bhagavad Gita, individually or in groups.",
    icon: "book",
  },
  {
    key: "bhajan",
    title: "Bhajan Sandhya & Kirtan",
    hi: "भजन संध्या व कीर्तन",
    description: "Evenings of bhajan, kirtan and naam-sankirtan with family and fellow devotees.",
    icon: "lamp",
  },
  {
    key: "satyanarayan",
    title: "Satyanarayan Katha & Pooja",
    hi: "सत्यनारायण कथा व पूजा",
    description: "Family poojas and kathas for auspicious occasions and new beginnings.",
    icon: "leaf",
  },
  {
    key: "sundarkand",
    title: "Sundarkand & Hanuman Chalisa Path",
    hi: "सुंदरकांड व हनुमान चालीसा पाठ",
    description: "Collective path of Sundarkand and Hanuman Chalisa for strength and blessings.",
    icon: "shield",
  },
  {
    key: "satsang",
    title: "Satsang & Naam Jap",
    hi: "सत्संग व नाम जप",
    description: "Satsang gatherings, naam jap and dhyan in a calm, devotional setting.",
    icon: "users",
  },
  {
    key: "utsav",
    title: "Utsav & Festival Celebrations",
    hi: "उत्सव व पर्व",
    description: "Janmashtami, Radhashtami, Annakut and other festivals celebrated with devotion.",
    icon: "sparkle",
  },
];

/** Practical notes shown with the events. Fill in once the owner confirms. */
export const eventInfo = {
  capacity: "[Add hall / courtyard capacity]",
  stay: "Devotees attending a katha or utsav can stay at the Dharamshala — rooms are subject to availability.",
  booking: "Dates, arrangements and charges are confirmed directly by the Dharamshala.",
  charges: "[Add charges / donation details if any]",
};

/* ------------------------------------------------------------------ */
/* तीर्थ दर्शन — sacred places near Ramkund, Panchavati                 */
/* ------------------------------------------------------------------ */

export interface NearbyPlace {
  name: string;
  hi: string;
  description: string;
  /** Approximate distance / how close. */
  distance: string;
  /** Google Maps search query */
  query: string;
}

export const locality = {
  en: "Near Ramkund, Panchavati",
  hi: "रामकुंड, पंचवटी के समीप",
  intro:
    "The Dharamshala stands in Panchavati, near Ramkund on the holy Godavari — the land where Shri Ram, Mata Sita and Lakshman spent part of their vanvas. Some of Nashik's most revered temples and ghats are a short walk away.",
};

export const nearbyWalk: NearbyPlace[] = [
  {
    name: "Ramkund",
    hi: "रामकुंड",
    description: "The most sacred ghat on the Godavari, where Shri Ram is believed to have bathed; the heart of the Simhastha Kumbh Mela.",
    distance: "In Panchavati",
    query: "Ramkund Panchavati Nashik",
  },
  {
    name: "Shri Kalaram Mandir",
    hi: "श्री कालाराम मंदिर",
    description: "Historic temple of Shri Ram, Mata Sita and Lakshman, famed for its idols of black stone.",
    distance: "In Panchavati",
    query: "Kalaram Mandir Panchavati Nashik",
  },
  {
    name: "Kapaleshwar Mahadev Mandir",
    hi: "कपालेश्वर महादेव मंदिर",
    description: "Ancient temple of Bhagwan Shiva on the steps facing Ramkund.",
    distance: "In Panchavati",
    query: "Kapaleshwar Mahadev Mandir Nashik",
  },
  {
    name: "Sita Gufa",
    hi: "सीता गुफा",
    description: "The cave associated with Mata Sita in the Ramayan, beside the five sacred banyan trees of Panchavati.",
    distance: "In Panchavati",
    query: "Sita Gufa Panchavati Nashik",
  },
  {
    name: "Naroshankar Mandir",
    hi: "नारोशंकर मंदिर",
    description: "An 18th-century riverside temple of Bhagwan Shiva, known for its great historic bell.",
    distance: "Godavari ghats",
    query: "Naroshankar Temple Nashik",
  },
  {
    name: "Sundarnarayan Mandir",
    hi: "सुंदरनारायण मंदिर",
    description: "Graceful 18th-century temple of Bhagwan Vishnu on the banks of the Godavari.",
    distance: "Godavari ghats",
    query: "Sundarnarayan Temple Nashik",
  },
  {
    name: "Goraram Mandir",
    hi: "गोराराम मंदिर",
    description: "Temple of Shri Ram in white stone, close to Kalaram Mandir.",
    distance: "In Panchavati",
    query: "Goraram Mandir Panchavati Nashik",
  },
  {
    name: "Tapovan",
    hi: "तपोवन",
    description: "Serene Ramayan site at the confluence of the Godavari and Kapila, associated with Lakshman.",
    distance: "approx. 3 km",
    query: "Tapovan Nashik",
  },
];

export const nearbyYatra: NearbyPlace[] = [
  {
    name: "Shri Trimbakeshwar Jyotirlinga",
    hi: "श्री त्र्यंबकेश्वर ज्योतिर्लिंग",
    description: "One of the twelve Jyotirlingas of Bhagwan Shiva, near Brahmagiri — the source of the Godavari.",
    distance: "approx. 30 km",
    query: "Trimbakeshwar Jyotirlinga Temple",
  },
  {
    name: "Anjaneri",
    hi: "अंजनेरी",
    description: "The hill revered as the birthplace of Shri Hanuman.",
    distance: "approx. 25 km",
    query: "Anjaneri Hanuman Birthplace",
  },
  {
    name: "Saptashrungi Devi, Vani",
    hi: "सप्तश्रृंगी देवी, वणी",
    description: "Revered hilltop shrine of the Divine Mother, counted among the Shakti Peethas of Maharashtra.",
    distance: "approx. 60 km",
    query: "Saptashrungi Devi Temple Vani",
  },
  {
    name: "Muktidham Mandir",
    hi: "मुक्तिधाम मंदिर",
    description: "White-marble temple with replicas of the twelve Jyotirlingas and verses of the Gita on its walls.",
    distance: "approx. 8 km",
    query: "Muktidham Temple Nashik Road",
  },
];

