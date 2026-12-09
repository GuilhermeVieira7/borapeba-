"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Gift } from "lucide-react";
import { useEvents } from "@/hooks/use-events";
import { useHydrated } from "@/hooks/use-today";
import { useSession } from "@/providers/session-provider";
import { Section } from "@/components/ui/section";
import { HeroBanner } from "@/components/events/hero-banner";
import { CategoryGrid } from "@/components/events/category-nav";
import { EventCard, EventCardSkeleton } from "@/components/events/event-card";
import { Rail } from "@/components/events/event-rail";
import { SearchBar } from "@/components/events/search-bar";
import { CitySelectorButton } from "@/components/location/city-selector";
import { NearbyTeaser } from "./nearby-teaser";
import { WeekendSchedule } from "./weekend-schedule";
import { NewsGrid } from "./news-grid";
import type { ResolvedEvent } from "@/types";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Boa madrugada";
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

export function HomeView() {
  const events = useEvents();
  const { interests, displayName, privacy } = useSession();
  const hydrated = useHydrated();

  const featured = useMemo(() => events?.filter((e) => e.featured) ?? null, [events]);
  const experiences = useMemo(
    () => events?.filter((e) => ["esportes", "cultura", "familia"].includes(e.category)).slice(0, 8) ?? null,
    [events],
  );
  const recommended = useMemo(() => {
    if (!events) return null;
    if (!privacy.personalized) return events.slice(0, 10);
    const preferred = events.filter((e) => interests.includes(e.category));
    return (preferred.length >= 4 ? preferred : events).slice(0, 10);
  }, [events, interests, privacy.personalized]);
  const food = useMemo(() => events?.filter((e) => e.category === "gastronomia") ?? null, [events]);
  const free = useMemo(() => events?.filter((e) => e.price.type === "free").slice(0, 6) ?? null, [events]);

  const name = displayName === "Visitante" ? "" : `, ${displayName.split(" ")[0]}`;

  return (
    <div className="space-y-10 pt-5 lg:space-y-14 lg:pt-8">
      <div className="space-y-4 px-5 lg:px-0">
        <div className="flex items-end justify-between gap-4">
          <div>
            <CitySelectorButton className="-ml-0.5 text-muted sm:hidden" />
            <h1 className="mt-1 text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-4xl" >
              {hydrated ? greeting() : "Olá"}
              {name}. <span className="text-muted">Bora sair?</span>
            </h1>
          </div>
        </div>
        <SearchBar className="lg:max-w-xl" />
      </div>

      <HeroBanner events={featured} />

      <motion.div {...reveal}>
        <CategoryGrid />
      </motion.div>

      <Section title="Experiências para viver" subtitle="Trilhas, oficinas, cinema e esporte pela cidade" href="/explorar">
        <EventRail events={experiences} variant="wide" label="Experiências" />
      </Section>

      <motion.div {...reveal}>
        <NearbyTeaser />
      </motion.div>

      <Section title="Recomendados para você" subtitle={privacy.personalized ? "Com base nos seus interesses" : "Personalização desativada"} href="/perfil#interesses" linkLabel="Ajustar">
        <EventRail events={recommended} label="Recomendados" />
      </Section>

      <Section title="Programação do fim de semana" subtitle="Escolha o dia e monte o seu roteiro" href="/proximos">
        <WeekendSchedule events={events} />
      </Section>

      <Section title="Experiências gastronômicas" subtitle="Do tacacá ao menu degustação" href="/explorar?categoria=gastronomia">
        <EventRail events={food} variant="wide" label="Gastronomia" />
      </Section>

      <Section title="Eventos gratuitos" subtitle="Programas bons que não custam nada" href="/explorar?categoria=gratuitos">
        <div className="grid gap-1 px-3 sm:grid-cols-2 lg:grid-cols-3 lg:px-0">
          {free
            ? free.map((e) => <EventCard key={e.slug} event={e} variant="horizontal" />)
            : Array.from({ length: 3 }, (_, i) => <EventCardSkeleton key={i} variant="horizontal" />)}
        </div>
        {free && free.length === 0 && (
          <p className="px-5 text-sm text-muted">
            <Gift className="mr-1 inline size-4" aria-hidden /> Nenhum evento gratuito nesta semana.
          </p>
        )}
      </Section>

      <Section title="Novidades" subtitle="Roteiros, seleções e o que mudou no app">
        <NewsGrid />
      </Section>

      <div className="px-5 lg:px-0">
        <p className="rounded-2xl border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-subtle">
          Agenda demonstrativa: eventos, locais e valores são ilustrativos e não representam programação oficial.{" "}
          <Link href="/privacidade" className="font-medium text-muted underline-offset-2 hover:underline">
            Como tratamos seus dados
          </Link>
        </p>
      </div>
    </div>
  );
}

function EventRail({
  events,
  variant = "vertical",
  label,
}: {
  events: ResolvedEvent[] | null;
  variant?: "vertical" | "wide";
  label: string;
}) {
  return (
    <Rail label={label}>
      {events
        ? events.map((e) => (
            <div role="listitem" key={e.slug} className="snap-start">
              <EventCard event={e} variant={variant} />
            </div>
          ))
        : Array.from({ length: 4 }, (_, i) => <EventCardSkeleton key={i} variant={variant} />)}
    </Rail>
  );
}
