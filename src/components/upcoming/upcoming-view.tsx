"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, LocateFixed, MapPin } from "lucide-react";
import { useMemo } from "react";
import { useEvents } from "@/hooks/use-events";
import { useToday } from "@/hooks/use-today";
import { formatRelativeDay, formatWeekday, startOfDay } from "@/lib/format";
import { useSession } from "@/providers/session-provider";
import { EventCard, EventCardSkeleton } from "@/components/events/event-card";
import { OriginBadge } from "@/components/ui/badge";
import type { ResolvedEvent } from "@/types";

/** Agenda cronológica agrupada por dia. */
export function UpcomingView() {
  const events = useEvents();
  const today = useToday();
  const { location, city } = useSession();

  const groups = useMemo(() => {
    if (!events) return null;
    const map = new Map<number, ResolvedEvent[]>();
    for (const e of events) {
      const key = startOfDay(e.date).getTime();
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return [...map.entries()].map(([key, list]) => ({ date: new Date(key), list }));
  }, [events]);

  return (
    <div className="space-y-6 pt-5 lg:pt-8">
      <header className="space-y-1 px-5 lg:px-0">
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-4xl">Próximos</h1>
        <p className="text-muted">Tudo o que vem por aí nas próximas duas semanas.</p>
      </header>

      <div className="px-5 lg:px-0">
        {location ? (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-accent">
              <LocateFixed className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Distâncias calculadas a partir da sua região</p>
              <p className="truncate text-xs text-muted">{location.label ?? "Posição compartilhada nesta sessão"}</p>
            </div>
            <OriginBadge origin={location.origin} />
          </div>
        ) : (
          <Link
            href="/perto-de-voce"
            className="group flex items-center gap-3 rounded-2xl border border-border surface-gradient p-4 transition-colors hover:border-primary/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-accent">
              <MapPin className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Mostrando a agenda de {city}</p>
              <p className="text-xs text-muted">Personalize para ver o que está mais perto de você</p>
            </div>
            <ArrowRight className="size-5 text-muted transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        )}
      </div>

      {!groups || !today ? (
        <div className="space-y-2 px-3 lg:px-0">
          {Array.from({ length: 5 }, (_, i) => (
            <EventCardSkeleton key={i} variant="horizontal" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map(({ date, list }, gi) => (
            <motion.section
              key={date.getTime()}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: Math.min(gi, 3) * 0.04 }}
              aria-label={formatWeekday(date)}
            >
              <div className="sticky top-16 z-10 flex items-baseline gap-2 bg-background/90 px-5 py-2 backdrop-blur-md lg:px-0">
                <h2 className="font-semibold">{formatRelativeDay(date, today)}</h2>
                <span className="text-sm text-subtle">
                  {formatWeekday(date)} · {list.length} {list.length === 1 ? "evento" : "eventos"}
                </span>
              </div>
              <div className="grid gap-1 px-3 sm:grid-cols-2 lg:px-0">
                {list.map((e) => (
                  <EventCard key={e.slug} event={e} variant="horizontal" />
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </div>
  );
}
