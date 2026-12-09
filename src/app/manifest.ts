import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Bora Peba",
    short_name: "Bora Peba",
    description: "Sua cidade. Suas experiências. Eventos, gastronomia e cultura em Parauapebas.",
    lang: "pt-BR",
    start_url: "/?origem=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#09090B",
    theme_color: "#09090B",
    categories: ["entertainment", "lifestyle", "travel"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Explorar", url: "/explorar", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Favoritos", url: "/favoritos", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
