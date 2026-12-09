import type { MetadataRoute } from "next";
import { EVENTS } from "@/data/events";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const pages = ["", "/explorar", "/proximos", "/perto-de-voce", "/privacidade"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "daily" as const, priority: p ? 0.7 : 1 })),
    ...EVENTS.map((e) => ({ url: `${base}/evento/${e.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
