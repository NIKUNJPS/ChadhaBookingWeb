/** Helpers for values that have not been officially supplied yet. */
import type { ContactDetails, SiteSettings } from "@/types";

/** A placeholder is any value written as "[ ... ]" or containing "[" — or empty. */
export function isPlaceholder(value: string | null | undefined): boolean {
  if (!value) return true;
  return /\[[^\]]*\]/.test(value);
}

/** Returns the value if it is real, otherwise `undefined` (used for schema.org output). */
export function official(value: string | null | undefined): string | undefined {
  return isPlaceholder(value) ? undefined : (value as string);
}

const digits = (v: string) => v.replace(/[^\d+]/g, "");

/** tel: link for any phone number. */
export const telHref = (num: string) => `tel:${digits(num)}`;

/** tel: link when the phone is known, else the contact page. */
export function phoneHref(contact: ContactDetails): string {
  return isPlaceholder(contact.phone) ? "/contact" : `tel:${digits(contact.phone)}`;
}

/** WhatsApp chat link when the number is known, else the contact page. */
export function whatsappHref(contact: ContactDetails, text?: string): string {
  const n = contact.whatsapp.replace(/\D/g, "");
  if (!n) return "/contact#whatsapp";
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function hasWhatsapp(contact: ContactDetails) {
  return contact.whatsapp.replace(/\D/g, "").length >= 10;
}

/** Google Maps directions link — falls back to a search by name + city. */
export function directionsHref(settings: SiteSettings): string {
  if (settings.contact.directionsUrl) return settings.contact.directionsUrl;
  const q = isPlaceholder(settings.contact.address)
    ? `${settings.name.en}, ${settings.city}`
    : settings.contact.address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
