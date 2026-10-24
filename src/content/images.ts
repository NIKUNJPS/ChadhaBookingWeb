/**
 * Image registry — every photograph on the website is the owner's actual photography
 * (or a crop of it). Regenerate sources with `npm run images`.
 * Static imports give Next.js exact dimensions + blur placeholders automatically.
 */
import type { SiteImage } from "@/types";

import frontFacade from "@/assets/images/front-facade.jpg";
import exteriorFacade from "@/assets/images/exterior-facade.jpg";
import courtyardMandir from "@/assets/images/courtyard-mandir.jpg";
import passage from "@/assets/images/passage.jpg";
import balcony from "@/assets/images/balcony.jpg";
import guestRoom from "@/assets/images/guest-room.jpg";
import guestRoomBeds from "@/assets/images/guest-room-beds.jpg";
import guestRoomPanorama from "@/assets/images/guest-room-panorama.jpg";
import bathroom from "@/assets/images/bathroom.jpg";
import shahStoresStorefront from "@/assets/images/shah-stores-storefront.jpg";
import mandirEntranceDoor from "@/assets/images/mandir-entrance-door.jpg";
import facadeSignboard from "@/assets/images/facade-signboard.jpg";
import mandirShrine from "@/assets/images/mandir-shrine.jpg";
import courtyardSkylight from "@/assets/images/courtyard-skylight.jpg";
import balconyJaali from "@/assets/images/balcony-jaali.jpg";
import passageLanterns from "@/assets/images/passage-lanterns.jpg";
import murtiDarshan from "@/assets/images/murti-darshan.jpg";
import murtiShringar from "@/assets/images/murti-shringar.jpg";
import murtiCanopy from "@/assets/images/murti-canopy.jpg";
import murtiFlute from "@/assets/images/murti-flute.jpg";
import murtiPushp from "@/assets/images/murti-pushp.jpg";
import murtiMukh from "@/assets/images/murti-mukh.jpg";
import shrineGarlands from "@/assets/images/shrine-garlands.jpg";
import mandirUtsav from "@/assets/images/mandir-utsav.jpg";
import courtyardUtsav from "@/assets/images/courtyard-utsav.jpg";
import bunkBeds from "@/assets/images/bunk-beds.jpg";
import bunkLockers from "@/assets/images/bunk-lockers.jpg";

export const images = {
  frontFacade: {
    src: frontFacade,
    alt: "Front facade of Shree Ganeshdas Gopaldas Chadha Dharamshala with Shah Stores and the entrance to Shree Gopal Krishna Mandir",
  },
  exteriorFacade: {
    src: exteriorFacade,
    alt: "Two-storey peach-coloured Dharamshala building with wooden windows, a tiled sloping roof and warm evening lights",
  },
  courtyardMandir: {
    src: courtyardMandir,
    alt: "Inner courtyard with a coloured-glass skylight, wooden galleries and Shree Gopal Krishna Mandir at the far end",
  },
  passage: {
    src: passage,
    alt: "Upper-floor guest passage with a wooden-beamed roof, terracotta-tiled floor and a carved wooden pavilion over the courtyard",
  },
  balcony: {
    src: balcony,
    alt: "Guest balcony with chairs and a table beneath a golden floral jaali, with a view of the trees outside",
  },
  guestRoom: {
    src: guestRoom,
    alt: "Spacious guest room with a double bed and an extra single bed, white walls, a wooden-beamed roof, traditional wooden doors and windows and a stone-tiled floor",
  },
  guestRoomBeds: {
    src: guestRoomBeds,
    alt: "Two joined beds with fresh bedsheets and pillows in a guest room with a wooden-beamed roof",
  },
  guestRoomPanorama: {
    src: guestRoomPanorama,
    alt: "Wide view of a guest room with a double bed, an extra single bed and traditional wooden doors",
  },
  bathroom: {
    src: bathroom,
    alt: "Clean attached bathroom with a western toilet, wash basin, shower taps and tiled walls",
  },
  shahStoresStorefront: {
    src: shahStoresStorefront,
    alt: "Shah Stores storefront — Kirana, Dry Fruits and General — with stocked shelves inside",
  },
  mandirEntranceDoor: {
    src: mandirEntranceDoor,
    alt: "Carved entrance doors of Shree Gopal Krishna Mandir depicting Shri Krishna with a flute and a peacock",
  },
  facadeSignboard: {
    src: facadeSignboard,
    alt: "Signboard reading Ganeshdas Gopaldas Chadha Dharamshala below traditional wooden windows",
  },
  mandirShrine: {
    src: mandirShrine,
    alt: "Shree Gopal Krishna Mandir shrine beneath the words Jai Shri Krishna",
  },
  courtyardSkylight: {
    src: courtyardSkylight,
    alt: "Coloured-glass skylight above the courtyard framed by carved wooden galleries and hanging bells",
  },
  balconyJaali: {
    src: balconyJaali,
    alt: "Golden floral jaali framing the view from a guest balcony",
  },
  passageLanterns: {
    src: passageLanterns,
    alt: "Carved wooden pavilion with golden hangings above the courtyard opening in the guest passage",
  },
  // ── Shree Gopal Krishna Mandir: darshan & utsav ──
  murtiDarshan: {
    src: murtiDarshan,
    alt: "Darshan of Shree Gopal Krishna holding the flute, adorned in violet and gold with a peacock-feather crown, surrounded by flowers",
  },
  murtiShringar: {
    src: murtiShringar,
    alt: "Shringar of Shree Gopal Krishna beneath cascades of white flowers and marigold garlands",
  },
  murtiCanopy: {
    src: murtiCanopy,
    alt: "Shree Gopal Krishna beneath a golden canopy and chandelier, framed by hanging flowers",
  },
  murtiFlute: {
    src: murtiFlute,
    alt: "Close view of Shree Gopal Krishna playing the flute, with a jewelled peacock-feather halo",
  },
  murtiPushp: {
    src: murtiPushp,
    alt: "Shree Gopal Krishna amid peacock feathers, blue and violet flowers and white floral strands",
  },
  murtiMukh: {
    src: murtiMukh,
    alt: "Close darshan of the serene face of Shree Gopal Krishna with floral crown and garlands",
  },
  shrineGarlands: {
    src: shrineGarlands,
    alt: "The garbhagriha of Shree Gopal Krishna Mandir decorated with marigold torans and flower strands",
  },
  mandirUtsav: {
    src: mandirUtsav,
    alt: "Shree Gopal Krishna Mandir decorated for an utsav beneath the Jai Shri Krishna sign",
  },
  courtyardUtsav: {
    src: courtyardUtsav,
    alt: "Devotees gathered in the festively lit courtyard leading to the mandir",
  },
  // ── Bunk beds with lockers ──
  bunkBeds: {
    src: bunkBeds,
    alt: "Bunk-bed room with steel bunk beds, fresh white bedding, reading lights, personal lockers beneath each bed and a wooden-beamed ceiling",
  },
  bunkLockers: {
    src: bunkLockers,
    alt: "Personal lockers with digital locks beneath the bunk beds",
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;
