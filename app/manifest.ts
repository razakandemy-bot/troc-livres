import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — ${SITE_TAGLINE}`,
    short_name: SITE_NAME,
    description:
      "Don, troc et vente à coût réduit de livres scolaires au Bénin.",
    start_url: "/",
    display: "standalone",
    background_color: "#fef7ec",
    theme_color: "#d96416",
    orientation: "portrait-primary",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    categories: ["education", "books", "social"],
    shortcuts: [
      { name: "Publier un livre", url: "/publier", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Rechercher", url: "/recherche", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
