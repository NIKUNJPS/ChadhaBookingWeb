/**
 * Content access layer.
 *
 * Every page reads data through these async functions — never from `src/content/*` directly.
 * Today they return the static content files. When the admin dashboard / CMS / database is
 * connected, only this file changes (e.g. `fetch(`${API}/rooms`, { next: { tags: ["rooms"] } })`),
 * and the whole site keeps working.
 */
import "server-only";
import { announcements, faqs, landmarks, siteSettings } from "@/content/site";
import { roomTypes, roomUnits } from "@/content/rooms";
import { facilities, mandir, shahStores } from "@/content/premises";
import { gallery, galleryCategories } from "@/content/gallery";
import { eventInfo, nearbyWalk, nearbyYatra, sacredEvents, shlokas } from "@/content/devotional";
import type { Announcement } from "@/types";

export async function getSiteSettings() {
  return siteSettings;
}

export async function getActiveAnnouncement(now = new Date()): Promise<Announcement | null> {
  return (
    announcements.find(
      (a) =>
        a.active &&
        (!a.startsAt || new Date(a.startsAt) <= now) &&
        (!a.endsAt || new Date(a.endsAt) >= now),
    ) ?? null
  );
}

export async function getAnnouncements() {
  return announcements;
}

export async function getRoomTypes() {
  return roomTypes;
}

export async function getRoomType(slug: string) {
  return roomTypes.find((r) => r.slug === slug) ?? null;
}

export async function getRoomUnits() {
  return roomUnits;
}

export async function getFacilities({ includeUnconfirmed = false } = {}) {
  return includeUnconfirmed ? facilities : facilities.filter((f) => f.confirmed);
}

export async function getMandir() {
  return mandir;
}

export async function getShahStores() {
  return shahStores;
}

export async function getGallery() {
  return { items: gallery, categories: galleryCategories };
}

export async function getLandmarks() {
  return landmarks;
}

export async function getFaqs() {
  return faqs;
}

export async function getSacredEvents() {
  return { events: sacredEvents, info: eventInfo };
}

export async function getNearbyPlaces() {
  return { walk: nearbyWalk, yatra: nearbyYatra };
}

export async function getShlokas() {
  return shlokas;
}
