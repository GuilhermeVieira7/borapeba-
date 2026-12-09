"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ResolvedEvent } from "@/types";
import { EventCard, EventCardSkeleton } from "@/components/events/event-card";
import { EmptyState } from "@/components/ui/empty-state";
import { CalendarDays } from "lucide-react";

const DAYS = [
  { key: 5, label: "Sexta" },
  { key: 6, label: "Sábado" },
  { key: 0, label: "Domingo" },
] as const;

/** Programação do fim de semana em abas por dia. */
export function WeekendSchedule({ events }: { events: ResolvedEvent[] | null }) {
  const weekend = useMemo(() => events?.filter((e) => e.isWeekend) ?? null, [events]);
  const [day, setDay] = useState<number>(6);
  const list = weekend?.filter((e) => e.date.getDay() === day) ?? null;
  const dateFor = (d: number) => weekend?.find((e) => e.date.getDay() === d)?.date;

  return (
    <div className="space-y-4 px-5 lg:px-0">
      <div role="tablist" aria-label="Dia do fim de semana" className="grid grid-cols-3 gap-1 rounded-2xl bg-surface p-1">
        {DAYS.map((d) => {
          const active = d.key === day;
          const date = dateFor(d.key);
          return (
            <button
              key={d.key}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setDay(d.key)}
              className={cn(
                "relative rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active ? "text-foreground" : "text-muted hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="weekend-tab"
                  className="absolute inset-0 rounded-xl bg-surface-3"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative block">{d.label}</span>
              <span className="relative block text-[0.6875rem] font-normal text-subtle">
                {date ? formatShortDate(date).split(", ")[1] : " "}
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-h-48">
        {!list ? (
          <div className="grid gap-1 sm:grid-cols-2">
            <EventCardSkeleton variant="horizontal" />
            <EventCardSkeleton variant="horizontal" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="grid gap-1 sm:grid-cols-2"
            >
              {list.length ? (
                list.map((e) => <EventCard key={e.slug} event={e} variant="horizontal" />)
              ) : (
                <EmptyState
                  icon={CalendarDays}
                  title="Nada marcado para esse dia ainda"
                  description="Novos eventos entram na agenda toda semana."
                  className="sm:col-span-2"
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
