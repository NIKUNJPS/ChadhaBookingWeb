/**
 * Room categories and room inventory.
 *
 * To add a new category later (e.g. "Family Room"), copy the Guest Room object,
 * give it a new `slug`, images and details — a page at /rooms/<slug> is generated
 * automatically, and it appears on the Rooms page and in the booking form.
 *
 * Do not publish prices or capacities until confirmed by the owner.
 */
import type { Amenity, RoomType, RoomUnit } from "@/types";
import { images } from "./images";

export const amenities = {
  bedding: { key: "bedding", label: "Clean bedding", hi: "स्वच्छ बिस्तर", icon: "bed" },
  steelBed: { key: "steelBed", label: "Steel beds", hi: "स्टील पलंग", icon: "bed" },
  fan: { key: "fan", label: "Ceiling fan", hi: "सीलिंग पंखा", icon: "fan" },
  window: { key: "window", label: "Windows with wooden shutters", hi: "लकड़ी की खिड़कियाँ", icon: "window" },
  seating: { key: "seating", label: "Seating", hi: "बैठने की व्यवस्था", icon: "chair" },
  architecture: { key: "architecture", label: "Traditional wooden architecture", hi: "पारंपरिक वास्तुकला", icon: "arch" },
  lighting: { key: "lighting", label: "Warm wall lighting", hi: "दीवार प्रकाश", icon: "lamp" },
  bathroom: { key: "bathroom", label: "Attached bathroom", hi: "संलग्न स्नानघर", icon: "bath" },
  peaceful: { key: "peaceful", label: "Peaceful environment", hi: "शांत वातावरण", icon: "leaf" },
  family: { key: "family", label: "Stay for the whole family", hi: "पूरे परिवार के लिए", icon: "family" },
  bunk: { key: "bunk", label: "Steel bunk beds", hi: "बंक बेड", icon: "bed" },
  locker: { key: "locker", label: "Personal locker with lock", hi: "निजी लॉकर", icon: "shield" },
  readingLight: { key: "readingLight", label: "Reading light & switch point at each bed", hi: "प्रत्येक बेड पर लाइट", icon: "lamp" },
  groups: { key: "groups", label: "Ideal for pilgrims & groups", hi: "यात्रियों व समूहों हेतु", icon: "users" },
  cleanBath: { key: "cleanBath", label: "Clean bathroom facilities", hi: "स्वच्छ स्नानघर सुविधा", icon: "bath" },
} satisfies Record<string, Amenity>;

export const roomTypes: RoomType[] = [
  {
    slug: "guest-room",
    name: { en: "Guest Room", hi: "अतिथि कक्ष" },
    summary:
      "A clean, spacious family room with its own attached bathroom, comfortable beds with fresh bedsheets, a wooden-beamed roof and traditional wooden doors and windows — simple comfort in a peaceful, devotional setting.",
    description: [
      "Our guest rooms are designed for a simple and restful stay. High ceilings with exposed wooden beams, clean white walls and traditional wooden doors and windows create a calm atmosphere after a day of darshan or travel.",
      "Each room is furnished with comfortable beds with fresh bedsheets and pillows, a ceiling fan, wooden windows and doors, and seating. Every room has its own attached bathroom, and each room comfortably accommodates a whole family.",
      "Being within the same premises as Shree Gopal Krishna Mandir and Shah Stores, guests have prayer and everyday essentials close at hand.",
    ],
    images: [
      images.guestRoom,
      images.guestRoomPanorama,
      images.guestRoomBeds,
      images.bathroom,
      images.balcony,
      images.passage,
    ],
    amenities: [
      amenities.family,
      amenities.bathroom,
      amenities.bedding,
      amenities.steelBed,
      amenities.fan,
      amenities.window,
      amenities.seating,
      amenities.architecture,
      amenities.lighting,
      amenities.peaceful,
    ],
    capacity: "Whole family",
    bathroom: "Attached bathroom in every room",
    count: 11,
    badge: { en: "11 Rooms", hi: "11 कमरे" },
    bookable: true,
  },
  {
    slug: "bunk-beds",
    name: { en: "Bunk Beds with Lockers", hi: "लॉकर सहित बंक बेड" },
    summary:
      "Comfortable steel bunk beds with fresh white bedding, a personal locker, and a reading light at every bed — a clean, secure and economical stay for pilgrims, groups and solo travellers.",
    description: [
      "Alongside our family rooms, the Dharamshala offers bunk beds with lockers — ideal for yatris, pilgrim groups and individual travellers visiting Ramkund and Panchavati.",
      "Each bed has clean white bedding, a pillow and blanket, its own reading light and switch point, and a personal locker with a lock beneath the bed to keep your belongings safe.",
      "The room shares the same traditional character as the rest of the Dharamshala — a high wooden-beamed ceiling, ceiling fans, marble-finish flooring and seating — all within the premises of Shree Gopal Krishna Mandir.",
    ],
    images: [images.bunkBeds, images.bunkLockers, images.passage, images.courtyardMandir],
    amenities: [
      amenities.bunk,
      amenities.locker,
      amenities.readingLight,
      amenities.bedding,
      amenities.groups,
      amenities.fan,
      amenities.seating,
      amenities.cleanBath,
      amenities.architecture,
      amenities.peaceful,
    ],
    capacity: "Individual beds — for pilgrims, groups & solo travellers",
    bathroom: "Clean bathroom facilities",
    badge: { en: "Bunk beds · Lockers", hi: "बंक बेड · लॉकर" },
    bookable: true,
  },
];

/**
 * Physical room inventory for the admin dashboard.
 * Numbers/floors are placeholders — replace with the actual room numbering.
 */
export const roomUnits: RoomUnit[] = Array.from({ length: 11 }, (_, i) => ({
  id: `room-${i + 1}`,
  number: `[Room ${String(i + 1).padStart(2, "0")}]`,
  typeSlug: "guest-room",
  floor: "[Add floor]",
  status: "available",
  price: null,
}));
