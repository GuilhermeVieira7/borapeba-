"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CATEGORY_MAP } from "@/data/categories";
import { formatPrice, formatShortDate } from "@/lib/format";
import type { ResolvedEvent } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SmartImage } from "./smart-image";
import { FavoriteButton } from "./favorite-button";

const INTERVAL = 6500;

/** Banner principal com eventos em destaque, troca automática e indicadores. */
export function HeroBanner({ events }: { events: ResolvedEvent[] | null }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = events?.length ?? 0;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (!count || paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, count, paused, go]);

  if (!events) return <Skeleton className="mx-5 aspect-[4/5] rounded-3xl sm:aspect-[16/9] lg:mx-0 lg:aspect-[21/9]" />;
  const event = events[index];
  if (!event) return null;

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Eventos em destaque"
      className="relative mx-5 overflow-hidden rounded-3xl bg-surface ring-1 ring-white/5 lg:mx-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={event.slug}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <SmartImage
              src={event.cover}
              alt=""
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 1100px, 100vw"
              category={event.category}
            />
          </motion.div>
        </AnimatePresence>
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/40 lg:to-transparent"
          aria-hidden
        />

        <FavoriteButton slug={event.slug} title={event.title} className="absolute top-4 right-4 z-10" />

        <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:max-w-xl lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={event.slug}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-3 flex flex-wrap gap-2">
                <Badge className="bg-primary text-white">Em destaque</Badge>
                <Badge variant="overlay">{CATEGORY_MAP[event.category].label}</Badge>
              </div>
              <h2 className="text-[1.75rem] leading-[1.08] font-semibold tracking-[-0.03em] text-white text-balance sm:text-4xl lg:text-5xl">
                {event.title}
              </h2>
              <p className="mt-2 line-clamp-2 max-w-md text-sm text-white/75 sm:text-base">{event.tagline}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden /> {formatShortDate(event.date)} · {event.startTime}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden /> {event.neighborhood}
                </span>
              </div>
              <div className="mt-5 flex items-center gap-3">
                <Link
                  href={`/evento/${event.slug}`}
                  className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition-transform active:scale-95"
                >
                  Ver detalhes
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <span className="text-sm font-medium text-white/80">{formatPrice(event.price, { long: true })}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="absolute top-5 left-5 z-10 flex gap-1.5 sm:top-auto sm:right-8 sm:bottom-9 sm:left-auto" role="tablist" aria-label="Selecionar destaque">
          {events.map((e, i) => (
            <button
              key={e.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Destaque ${i + 1}: ${e.title}`}
              onClick={() => go(i)}
              className="relative h-1.5 overflow-hidden rounded-full bg-white/30 transition-[width] duration-500"
              style={{ width: i === index ? 28 : 8 }}
            >
              {i === index && !paused && (
                <motion.span
                  key={`${e.slug}-${index}`}
                  className="absolute inset-y-0 left-0 bg-white"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: INTERVAL / 1000, ease: "linear" }}
                />
              )}
              {i === index && paused && <span className="absolute inset-0 bg-white" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
