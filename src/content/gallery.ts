import type { GalleryCategory, GalleryItem } from "@/types";
import { images } from "./images";

export const galleryCategories: { key: GalleryCategory; label: string; hi: string }[] = [
  { key: "exterior", label: "Exterior", hi: "बाहरी दृश्य" },
  { key: "rooms", label: "Rooms", hi: "कमरे" },
  { key: "mandir", label: "Mandir", hi: "मंदिर" },
  { key: "courtyard", label: "Courtyard", hi: "आँगन" },
  { key: "passages", label: "Passages", hi: "गलियारे" },
  { key: "balconies", label: "Balconies", hi: "बालकनी" },
  { key: "shah-stores", label: "Shah Stores", hi: "शाह स्टोअर्स" },
  { key: "architecture", label: "Architecture", hi: "वास्तुकला" },
];

/** Order here = order in the gallery. Add owner photographs to src/assets/images and list them here. */
export const gallery: GalleryItem[] = [
  { id: "murti-darshan", title: "Darshan of Shree Gopal Krishna", categories: ["mandir"], ...images.murtiDarshan },
  { id: "front-facade", title: "The Dharamshala, front facade", categories: ["exterior", "architecture", "shah-stores", "mandir"], ...images.frontFacade },
  { id: "courtyard-mandir", title: "Courtyard & Shree Gopal Krishna Mandir", categories: ["courtyard", "mandir", "architecture"], ...images.courtyardMandir },
  { id: "murti-flute", title: "Venu-dhari Gopal — the Lord with his flute", categories: ["mandir"], ...images.murtiFlute },
  { id: "mandir-utsav", title: "The mandir dressed for utsav", categories: ["mandir", "courtyard"], ...images.mandirUtsav },
  { id: "guest-room", title: "Guest room", categories: ["rooms"], ...images.guestRoom },
  { id: "guest-room-panorama", title: "Spacious family room", categories: ["rooms"], ...images.guestRoomPanorama },
  { id: "guest-room-beds", title: "Beds with fresh linen", categories: ["rooms"], ...images.guestRoomBeds },
  { id: "bunk-beds", title: "Bunk beds with lockers", categories: ["rooms"], ...images.bunkBeds },
  { id: "passage", title: "Guest passage", categories: ["passages", "architecture"], ...images.passage },
  { id: "mandir-door", title: "Carved mandir doors — Shri Krishna & peacock", categories: ["mandir", "architecture"], ...images.mandirEntranceDoor },
  { id: "balcony", title: "Balcony with seating", categories: ["balconies", "architecture"], ...images.balcony },
  { id: "exterior-facade", title: "Evening view of the building", categories: ["exterior", "architecture"], ...images.exteriorFacade },
  { id: "murti-shringar", title: "Pushp shringar", categories: ["mandir"], ...images.murtiShringar },
  { id: "courtyard-utsav", title: "Devotees in the courtyard", categories: ["courtyard", "mandir"], ...images.courtyardUtsav },
  { id: "bathroom", title: "Attached bathroom", categories: ["rooms"], ...images.bathroom },
  { id: "shah-stores", title: "Shah Stores", categories: ["shah-stores"], ...images.shahStoresStorefront },
  { id: "skylight", title: "Coloured-glass skylight", categories: ["courtyard", "architecture"], ...images.courtyardSkylight },
  { id: "murti-mukh", title: "Mukh darshan", categories: ["mandir"], ...images.murtiMukh },
  { id: "shrine-garlands", title: "Garbhagriha adorned with torans", categories: ["mandir"], ...images.shrineGarlands },
  { id: "murti-canopy", title: "Beneath the golden canopy", categories: ["mandir"], ...images.murtiCanopy },
  { id: "murti-pushp", title: "Amid peacock feathers and flowers", categories: ["mandir"], ...images.murtiPushp },
  { id: "mandir-shrine", title: "Jai Shri Krishna — the shrine", categories: ["mandir"], ...images.mandirShrine },
  { id: "jaali", title: "Golden floral jaali", categories: ["balconies", "architecture"], ...images.balconyJaali },
  { id: "lanterns", title: "Carved pavilion above the courtyard", categories: ["passages", "architecture"], ...images.passageLanterns },
  { id: "signboard", title: "The Dharamshala signboard", categories: ["exterior"], ...images.facadeSignboard },
];
