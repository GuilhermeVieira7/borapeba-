import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Política de segurança de conteúdo.
 * `connect-src 'self'` impede que o navegador envie dados para qualquer
 * domínio externo: fotos e coordenadas nunca saem do aparelho.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob: mediastream:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

/**
 * CSP do painel do professor (`/demonstracao/painel`).
 * O mapa interativo (Leaflet) carrega blocos do OpenStreetMap, então `img-src` e
 * `connect-src` liberam esse host — e somente nessa rota. O restante do app mantém
 * `connect-src 'self'`, de modo que o módulo de conscientização continua sem envio externo.
 */
const panelContentSecurityPolicy = contentSecurityPolicy
  .replace("img-src 'self' data: blob:", "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://tile.openstreetmap.org")
  .replace(
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    `connect-src 'self' https://*.tile.openstreetmap.org https://tile.openstreetmap.org${isDev ? " ws: wss:" : ""}`,
  );

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(self), geolocation=(self), microphone=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [new URL("https://images.unsplash.com/**")],
  },
  async headers() {
    return [
      {
        source: "/demonstracao/painel",
        headers: securityHeaders.map((h) =>
          h.key === "Content-Security-Policy" ? { key: h.key, value: panelContentSecurityPolicy } : h,
        ),
      },
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
