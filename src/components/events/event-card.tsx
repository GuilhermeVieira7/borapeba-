"use client";

import Link from "next/link";
import { CalendarDays, Clock, MapPin, Navigation } from "lucide-react";
import { CATEGORY_MAP } from "@/data/categories";
import { formatPrice, formatShortDate } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { ResolvedEvent } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "./favorite-button";
import { SmartImage } from "./smart-image";

type Variant = "vertical" | "horizontal" | "wide";

interface EventCardProps {
  event: ResolvedEvent;
  variant?: Variant;
  className?: string;
  priority?: boolean;
}

/** Card de evento com capa, metadados, preço, distância e favorito. */
export function EventCard({ event, variant = "vertical", className, priority }: EventCardProps) {
  const category = CATEGORY_MAP[event.category];
  const free = event.price.type === "free";

  if (variant === "horizontal") {
    return (
      <Link
        href={`/evento/${event.slug}`}
        className={cn(
          "group flex gap-4 rounded-2xl p-2 transition-colors hover:bg-surface focus-visible:bg-surface",
          className,
        )}
      >
        <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-surface sm:w-28">
          <SmartImage
            src={event.cover}
            alt=""
            fill
            sizes="112px"
            category={event.category}
            className="group-hover:scale-105"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-1">
          <span className="text-xs font-medium text-accent">{category.label}</span>
          <h3 className="line-clamp-2 font-semibold leading-snug">{event.title}</h3>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" aria-hidden /> {formatShortDate(event.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden /> {event.startTime}
            </span>
          </p>
          <p className="flex items-center justify-between gap-2 text-xs text-muted">
            <span className="inline-flex min-w-0 items-center gap-1 truncate">
              <MapPin className="size-3.5 shrink-0" aria-hidden /> {event.neighborhood}
              {event.distanceKm !== undefined && <span className="text-subtle">· {formatDistance(event.distanceKm)}</span>}
            </span>
            <span className={cn("shrink-0 font-semibold", free ? "text-green-400" : "text-foreground")}>
              {formatPrice(event.price)}
            </span>
          </p>
        </div>
        <FavoriteButton slug={event.slug} title={event.title} variant="plain" className="mt-1 size-9 self-start" />
      </Link>
    );
  }

  return (
    <Link
      href={`/evento/${event.slug}`}
      className={cn(
        "group block shrink-0 snap-start",
        variant === "wide" ? "w-[min(84vw,22rem)]" : "w-[min(68vw,16.5rem)]",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl bg-surface ring-1 ring-white/5",
          variant === "wide" ? "aspect-[16/10]" : "aspect-[4/5]",
        )}
      >
        <SmartImage
          src={event.cover}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 22rem, 80vw"
          category={event.category}
          className="group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" aria-hidden />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="overlay">{category.short}</Badge>
          {event.isNew && <Badge className="bg-primary text-white">Novo</Badge>}
        </div>
        <FavoriteButton slug={event.slug} title={event.title} className="absolute top-2.5 right-2.5" />
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
          <span className="rounded-lg bg-black/50 px-2 py-1 text-xs font-semibold backdrop-blur-md">
            {formatShortDate(event.date)} · {event.startTime}
          </span>
          {event.distanceKm !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/50 px-2 py-1 text-xs font-medium backdrop-blur-md">
              <Navigation className="size-3" aria-hidden /> {formatDistance(event.distanceKm)}
            </span>
          )}
        </div>
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        <h3 className="line-clamp-1 font-semibold tracking-tight transition-colors group-hover:text-accent">
          {event.title}
        </h3>
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="inline-flex min-w-0 items-center gap-1 truncate text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            {event.neighborhood}
          </span>
          <span className={cn("shrink-0 font-semibold", free ? "text-green-400" : "text-foreground")}>
            {formatPrice(event.price)}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function EventCardSkeleton({ variant = "vertical" }: { variant?: Variant }) {
  if (variant === "horizontal")
    return (
      <div className="flex gap-4 p-2">
        <Skeleton className="aspect-square w-24 rounded-xl sm:w-28" />
        <div className="flex-1 space-y-2.5 py-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
    );
  return (
    <div className={cn("shrink-0", variant === "wide" ? "w-[min(84vw,22rem)]" : "w-[min(68vw,16.5rem)]")}>
      <Skeleton className={cn("rounded-2xl", variant === "wide" ? "aspect-[16/10]" : "aspect-[4/5]")} />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  );
}
