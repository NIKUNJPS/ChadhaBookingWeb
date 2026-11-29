import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shree Ganeshdas Gopaldas Chadha Dharamshala",
    short_name: "Chadha Dharamshala",
    description: "Peaceful guest accommodation in Nashik with Shree Gopal Krishna Mandir and Shah Stores within the premises.",
    start_url: "/book",
    display: "standalone",
    background_color: "#FFFAF2",
    theme_color: "#43271C",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
