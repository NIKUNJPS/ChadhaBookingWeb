import type { Metadata } from "next";
import { images } from "@/content/images";
import { getGallery } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/Primitives";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { BookingCta } from "@/components/sections/Sections";

export const metadata: Metadata = pageMetadata({
  title: "Photos — Rooms, Mandir & Courtyard",
  description:
    "Photographs of Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik — exterior, rooms, Shree Gopal Krishna Mandir, courtyard, passages, balconies, Shah Stores and architecture.",
  path: "/gallery",
  image: images.courtyardMandir,
});

export default async function GalleryPage() {
  const { items, categories } = await getGallery();
  return (
    <>
      <PageHero
        image={images.balcony}
        position="50% 40%"
        eyebrow="Gallery"
        eyebrowHi="चित्र दीर्घा"
        title="A glimpse of the Dharamshala"
        subtitle="Every photograph here is of the Dharamshala itself — its rooms, mandir, courtyard and traditional architecture."
        crumbs={[{ name: "Gallery", path: "/gallery" }]}
      />
      <section className="section" aria-label="Photographs">
        <div className="container">
          <GalleryGrid items={items} categories={categories} />
        </div>
      </section>
      <BookingCta image={images.exteriorFacade} />
    </>
  );
}
