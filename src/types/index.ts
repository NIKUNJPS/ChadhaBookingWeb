/**
 * Domain types shared by the public website, the booking system and the admin dashboard.
 * These mirror the entities an admin will eventually manage (rooms, bookings, gallery,
 * mandir information, store, contact details, announcements).
 */
import type { StaticImageData } from "next/image";

/** Bilingual text. `hi` is optional so English-only fields remain valid. */
export interface Bilingual {
  en: string;
  hi?: string;
}

export interface SiteImage {
  src: StaticImageData | string;
  alt: string;
  /** Required when `src` is a remote/string URL (admin-uploaded images). */
  width?: number;
  height?: number;
  caption?: string;
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export interface ContactDetails {
  /** Main phone, shown everywhere and used for the Call buttons. */
  phone: string;
  /** Second phone number (optional, "" to hide). */
  altPhone: string;
  /** Numbers (with country code, digits only) that receive booking & enquiry notifications. */
  notifyNumbers: string[];
  /** WhatsApp number in international format without "+" or spaces, e.g. "9198xxxxxxxx". */
  whatsapp: string;
  address: string;
  /** Google plus code, e.g. "2Q5V+G45" */
  plusCode?: string;
  /** Name shown on the map pin and map card. */
  mapLabel: string;
  /** Google Maps "Embed a map" iframe src. Empty = show placeholder panel. */
  mapEmbedUrl: string;
  /** Google Maps place / directions link. Empty = search by name. */
  directionsUrl: string;
  geo?: { lat: number; lng: number };
}

export interface GuestTimings {
  /** Mandatory — supplied by the owner. */
  checkOut: string;
  /** Mandatory — supplied by the owner. */
  gateClosing: string;
  /** Not yet supplied. Keep `null` until the official time is provided. */
  checkIn: string | null;
}

export interface SiteSettings {
  name: { en: string; hi: string; short: string };
  tagline: Bilingual;
  /** Neighbourhood, e.g. "Near Ramkund, Panchavati" */
  locality: { en: string; hi: string };
  city: string;
  region: string;
  countryCode: string;
  totalRooms: number;
  contact: ContactDetails;
  timings: GuestTimings;
  devotionalLine: { enabled: boolean; text: string };
  social: { label: string; href: string }[];
}

/* ------------------------------------------------------------------ */
/* Rooms & availability                                                */
/* ------------------------------------------------------------------ */

export type RoomStatus = "available" | "occupied" | "maintenance" | "blocked";

export interface Amenity {
  key: string;
  label: string;
  hi?: string;
  icon: IconName;
}

/** A category of room shown publicly (e.g. "Guest Room"). */
export interface RoomType {
  slug: string;
  name: Bilingual;
  summary: string;
  description: string[];
  images: SiteImage[];
  amenities: Amenity[];
  /** Placeholder string until confirmed by the owner. */
  capacity: string;
  bathroom: string;
  /** Number of rooms of this type (omit when not a room count, e.g. bunk beds). */
  count?: number;
  /** Short label on the room card photo, e.g. "11 Rooms". */
  badge: Bilingual;
  bookable: boolean;
}

/** A physical room in the inventory (admin). */
export interface RoomUnit {
  id: string;
  number: string;
  typeSlug: string;
  floor: string;
  status: RoomStatus;
  price: number | null;
  notes?: string;
}

/* ------------------------------------------------------------------ */
/* Bookings                                                            */
/* ------------------------------------------------------------------ */

export type RoomKind = "family" | "bunk";

/** A physical room as stored in the database and edited on /admin/rooms. */
export interface Room {
  id: number;
  number: number;
  floor: string;
  type: RoomKind;
  capacity: number;
  /** Bunk beds in the room (type "bunk" only). */
  beds: number;
  active: boolean;
  notes: string;
}

export const BOOKING_STATUSES = [
  "requested",
  "confirmed",
  "checked-in",
  "checked-out",
  "cancelled",
  "no-show",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Statuses that hold a room for their dates (used by the double-booking check). */
export const ACTIVE_BOOKING_STATUSES = ["requested", "confirmed", "checked-in"] as const satisfies readonly BookingStatus[];

export const BOOKING_SOURCES = ["website", "phone", "walk-in"] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number];

/** A room (or one bunk bed in it) to assign. bed 0 = the whole room, 1..n = one bunk bed. */
export interface RoomRequest {
  roomId: number;
  bed: number;
}

/** A room (or one bunk bed in it) assigned to a booking. */
export interface AssignedRoom extends RoomRequest {
  roomNumber: number;
}

/** A maintenance / out-of-service block for the nights [startDate, endDate). */
export interface RoomBlock {
  id: number;
  roomId: number;
  roomNumber: number;
  startDate: string;
  endDate: string;
  reason: string;
}

/** One row of the audit log (admin only). */
export interface AuditEntry {
  id: number;
  entity: string;
  entityId: string;
  action: string;
  actor: string;
  at: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

export interface BookingRequestInput {
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
  rooms: number;
  roomType: string;
  fullName: string;
  mobile: string;
  email: string;
  specialRequest: string;
  acknowledgedTimings: boolean;
}

export interface Booking extends BookingRequestInput {
  id: string; // booking reference, e.g. CDS-260925-7K3Q
  status: BookingStatus;
  source: BookingSource;
  assignedRooms: AssignedRoom[];
  altMobile: string;
  idProofType: string;
  idProofNumber: string;
  idProof2Type: string;
  idProof2Number: string;
  /** Whole rupees. */
  amount: number;
  advance: number;
  paymentMode: string;
  /** Internal admin notes (never shown publicly). */
  notes: string;
  createdAt: string;
  updatedAt: string;
  payment: { provider: string; status: "not-required" | "pending" | "paid" | "failed"; amount?: number };
}

export interface ContactMessage {
  id: string;
  topic?: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

export type GalleryCategory =
  | "exterior"
  | "rooms"
  | "mandir"
  | "courtyard"
  | "passages"
  | "balconies"
  | "shah-stores"
  | "architecture";

export interface GalleryItem extends SiteImage {
  id: string;
  categories: GalleryCategory[];
  title: string;
}

export interface Announcement {
  id: string;
  message: string;
  hi?: string;
  kind: "notice" | "festival" | "darshan" | "availability";
  active: boolean;
  link?: { label: string; href: string };
  /** ISO dates; omit for always-on. */
  startsAt?: string;
  endsAt?: string;
}

export interface Facility {
  key: string;
  title: string;
  hi?: string;
  description: string;
  icon: IconName;
  /**
   * Only `confirmed` facilities are shown publicly. Add new ones (Wi-Fi, parking, etc.)
   * with `confirmed: false` and switch them on once the owner verifies them.
   */
  confirmed: boolean;
}

export interface MandirInfo {
  name: Bilingual;
  introduction: string[];
  darshanTimings: string;
  aartiTimings: string;
  specialEvents: string;
  etiquette: { title: string; text: string }[];
}

export interface StoreInfo {
  name: Bilingual;
  subtitle: Bilingual;
  description: string[];
  categories: { key: string; title: string; hi: string; description: string; icon: IconName }[];
  timings: string;
  phone: string;
  daan: {
    intro: string;
    purposes: { key: string; title: string; hi: string; description: string; icon: IconName }[];
    steps: { title: string; text: string }[];
    note: string;
  };
}

export interface Landmark {
  name: string;
  distance: string;
  note?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export type IconName =
  | "bed"
  | "fan"
  | "window"
  | "chair"
  | "bath"
  | "leaf"
  | "temple"
  | "store"
  | "arch"
  | "balcony"
  | "courtyard"
  | "users"
  | "door"
  | "lamp"
  | "clock"
  | "gate"
  | "phone"
  | "whatsapp"
  | "mail"
  | "pin"
  | "calendar"
  | "family"
  | "basket"
  | "almond"
  | "box"
  | "sparkle"
  | "shield"
  | "check"
  | "info"
  | "book";
