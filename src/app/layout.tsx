import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { AppProviders } from "@/providers/app-providers";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { TrainingBar } from "@/components/training/training-bar";
import { EntryInvite } from "@/components/demonstracao/entry-invite";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker";
import { SplashScreen } from "@/components/pwa/splash-screen";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Bora Peba · Sua cidade. Suas experiências.",
    template: "%s · Bora Peba",
  },
  description:
    "Descubra shows, gastronomia, esportes, cultura e vida noturna em Parauapebas. Agenda demonstrativa com experiências locais.",
  applicationName: "Bora Peba",
  keywords: ["Parauapebas", "eventos", "agenda", "gastronomia", "shows", "Pará"],
  appleWebApp: { capable: true, title: "Bora Peba", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Bora Peba",
    title: "Bora Peba · Sua cidade. Suas experiências.",
    description: "Agenda de eventos e experiências em Parauapebas, PA.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Bora Peba" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body className="min-h-dvh">
        <a
          href="#conteudo"
          className="sr-only z-[60] rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Pular para o conteúdo
        </a>
        <AppProviders>
          <SplashScreen />
          <AppHeader />
          <OfflineBanner />
          <main id="conteudo" className="mx-auto w-full max-w-6xl lg:px-8">
            {children}
          </main>
          <SiteFooter />
          <TrainingBar />
          <BottomNav />
          <EntryInvite />
        </AppProviders>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
