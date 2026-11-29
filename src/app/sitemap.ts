import type { MetadataRoute } from "next";
import { getRoomTypes } from "@/lib/cms";
import { absoluteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rooms = await getRoomTypes();
  const pages: [string, number][] = [
    ["/book", 1],
    ["/home", 0.9],
    ["/rooms", 0.9],
    ["/mandir", 0.9],
    ["/religious-events", 0.8],
    ["/about", 0.8],
    ["/facilities", 0.7],
    ["/shah-stores", 0.7],
    ["/gallery", 0.7],
    ["/location", 0.8],
    ["/contact", 0.8],
    ["/privacy-policy", 0.2],
    ["/terms", 0.2],
  ];
  const now = new Date();
  return [
    ...pages.map(([path, priority]) => ({ url: absoluteUrl(path), lastModified: now, priority })),
    ...rooms.map((r) => ({ url: absoluteUrl(`/rooms/${r.slug}`), lastModified: now, priority: 0.8 })),
  ];
}
