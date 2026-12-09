"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Info,
  MapPin,
  Navigation,
  Share2,
  Ticket,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { CATEGORY_MAP } from "@/data/categories";
import { useEvents } from "@/hooks/use-events";
import { formatLongDate, formatPrice } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { EventItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/events/favorite-button";
import { SmartImage } from "@/components/events/smart-image";
import { EventCard } from "@/components/events/event-card";
import { Rail } from "@/components/events/event-rail";
import { StylizedMap } from "@/components/map/stylized-map";
import { useSession } from "@/providers/session-provider";
import { Gallery } from "./gallery";

export function EventDetail({ event }: { event: EventItem }) {
  const router = useRouter();
  const events = useEvents();
  const { location } = useSession();
  const resolved = events?.find((e) => e.slug === event.slug);
  const [interested, setInterested] = useState(false);
  const [shared, setShared] = useState(false);
  const category = CATEGORY_MAP[event.category];

  const similar = useMemo(
    () => events?.filter((e) => e.slug !== event.slug && e.category === event.category).slice(0, 6) ?? [],
    [events, event],
  );

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: event.title, text: event.tagline, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        window.setTimeout(() => setShared(false), 2200);
      }
    } catch {
      /* compartilhamento cancelado */
    }
  };

  return (
    <article className="pb-32 lg:pb-12">
      {/* Capa */}
      <div className="relative lg:mt-8 lg:overflow-hidden lg:rounded-3xl">
        <div className="relative aspect-[4/3.4] sm:aspect-[16/8] lg:aspect-[21/8]">
          <SmartImage src={event.cover} alt={`Foto de capa: ${event.title}`} fill priority sizes="(min-width:1024px) 1100px, 100vw" category={event.category} />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-black/30" aria-hidden />
        </div>
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <Button
            variant="glass"
            size="icon"
            aria-label="Voltar"
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
          >
            <ArrowLeft />
          </Button>
          <div className="flex gap-2">
            <Button variant="glass" size="icon" aria-label="Compartilhar evento" onClick={share}>
              {shared ? <Check /> : <Share2 />}
            </Button>
            <FavoriteButton slug={event.slug} title={event.title} />
          </div>
        </div>
      </div>

      <div className="relative -mt-16 space-y-8 px-5 lg:mt-8 lg:grid lg:grid-cols-[1fr_22rem] lg:gap-10 lg:space-y-0 lg:px-0">
        <div className="space-y-8">
          <header className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">{category.label}</Badge>
              {event.tags.map((t) => (
                <Badge key={t} variant="outline">
                  {t}
                </Badge>
              ))}
            </div>
            <h1 className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">{event.title}</h1>
            <p className="text-base text-muted sm:text-lg">{event.tagline}</p>
            <p className="inline-flex items-center gap-1.5 text-xs text-subtle">
              <Info className="size-3.5" aria-hidden /> Evento demonstrativo. Sem venda de ingressos.
            </p>
          </header>

          {/* Informações rápidas */}
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 lg:hidden">
            <QuickInfo icon={CalendarDays} label="Data">
              {resolved ? formatLongDate(resolved.date) : <Skeleton className="h-4 w-32" />}
            </QuickInfo>
            <QuickInfo icon={Clock} label="Horário">
              {event.startTime} às {event.endTime}
            </QuickInfo>
            <QuickInfo icon={MapPin} label="Região">
              {event.neighborhood}
              {resolved?.distanceKm !== undefined && <span className="text-subtle"> · {formatDistance(resolved.distanceKm)}</span>}
            </QuickInfo>
          </dl>

          <section aria-labelledby="sobre" className="space-y-3">
            <h2 id="sobre" className="text-lg font-semibold">Sobre o evento</h2>
            {event.description.map((p, i) => (
              <p key={i} className="leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>

          <section aria-labelledby="galeria" className="space-y-3">
            <h2 id="galeria" className="text-lg font-semibold">Galeria</h2>
            <Gallery images={event.gallery} title={event.title} category={event.category} />
          </section>

          <section aria-labelledby="programacao" className="space-y-4">
            <h2 id="programacao" className="text-lg font-semibold">Programação</h2>
            <ol className="relative space-y-5 border-l border-border-strong pl-6">
              {event.schedule.map((item, i) => (
                <motion.li
                  key={item.time + item.title}
                  initial={{ opacity: 0, x: -6 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="relative"
                >
                  <span className="absolute top-1.5 -left-[1.82rem] size-3 rounded-full border-2 border-background bg-accent" aria-hidden />
                  <p className="text-sm font-semibold text-accent tabular-nums">{item.time}</p>
                  <p className="font-medium">{item.title}</p>
                  {item.detail && <p className="text-sm text-muted">{item.detail}</p>}
                </motion.li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="local" className="space-y-3">
            <h2 id="local" className="text-lg font-semibold">Localização aproximada</h2>
            <div className="overflow-hidden rounded-2xl border border-border">
              <StylizedMap
                className="aspect-[16/9]"
                markers={[{ id: event.slug, coords: event.coords, category: event.category, label: event.venue }]}
                selectedId={event.slug}
                user={location ? { coords: location.coords, accuracy: location.accuracy, origin: location.origin } : null}
              />
              <div className="flex items-start gap-3 bg-surface p-4">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{event.venue}</p>
                  <p className="text-sm text-muted">
                    {event.neighborhood}, Parauapebas · endereço exato informado pela organização
                  </p>
                </div>
                {resolved?.distanceKm !== undefined && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-accent">
                    <Navigation className="size-4" aria-hidden />
                    {formatDistance(resolved.distanceKm)}
                  </span>
                )}
              </div>
            </div>
            {!location && (
              <Link href="/perto-de-voce" className="inline-flex text-sm font-medium text-accent hover:underline">
                Ver a distância a partir da minha região
              </Link>
            )}
          </section>

          <section aria-labelledby="informacoes" className="space-y-3">
            <h2 id="informacoes" className="text-lg font-semibold">Informações complementares</h2>
            <dl className="divide-y divide-border rounded-2xl border border-border bg-surface">
              {[
                { label: "Organização", value: event.organizer },
                ...(event.capacity ? [{ label: "Capacidade", value: event.capacity }] : []),
                ...event.info,
                ...(event.price.note ? [{ label: "Valores", value: event.price.note }] : []),
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-4 py-3.5 text-sm">
                  <dt className="text-muted">{row.label}</dt>
                  <dd className="text-right font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Lateral (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4 rounded-3xl border border-border bg-surface p-6">
            <dl className="space-y-4">
              <SideInfo icon={CalendarDays} label="Data">
                {resolved ? formatLongDate(resolved.date) : <Skeleton className="h-4 w-36" />}
              </SideInfo>
              <SideInfo icon={Clock} label="Horário">
                {event.startTime} às {event.endTime}
              </SideInfo>
              <SideInfo icon={MapPin} label="Local">
                {event.venue} · {event.neighborhood}
              </SideInfo>
              {event.capacity && (
                <SideInfo icon={Users} label="Capacidade">
                  {event.capacity}
                </SideInfo>
              )}
            </dl>
            <div className="border-t border-border pt-4">
              <p className="text-sm text-muted">Valor demonstrativo</p>
              <p className={cn("text-2xl font-semibold", event.price.type === "free" && "text-green-400")}>
                {formatPrice(event.price, { long: true })}
              </p>
            </div>
            <InterestButton interested={interested} onToggle={() => setInterested((v) => !v)} />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12 space-y-4" aria-labelledby="similares">
          <h2 id="similares" className="px-5 text-lg font-semibold lg:px-0">
            Você também pode curtir
          </h2>
          <Rail label="Eventos parecidos">
            {similar.map((e) => (
              <div role="listitem" key={e.slug}>
                <EventCard event={e} />
              </div>
            ))}
          </Rail>
        </section>
      )}

      {/* Barra fixa (celular) */}
      <div className="fixed inset-x-0 bottom-[calc(var(--nav-height)+var(--safe-bottom))] z-30 border-t border-white/[0.06] bg-background/90 px-5 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Valor demonstrativo</p>
            <p className={cn("truncate font-semibold", event.price.type === "free" && "text-green-400")}>
              {formatPrice(event.price, { long: true })}
            </p>
          </div>
          <InterestButton interested={interested} onToggle={() => setInterested((v) => !v)} />
        </div>
      </div>
    </article>
  );
}

function InterestButton({ interested, onToggle }: { interested: boolean; onToggle: () => void }) {
  return (
    <Button
      onClick={onToggle}
      variant={interested ? "secondary" : "primary"}
      className="min-w-40 lg:w-full"
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={interested ? "y" : "n"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="inline-flex items-center gap-2"
        >
          {interested ? <Check className="size-4 text-green-400" /> : <Ticket className="size-4" />}
          {interested ? "Interesse salvo" : "Tenho interesse"}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}

function QuickInfo({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 bg-surface p-4">
      <Icon className="size-5 shrink-0 text-accent" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-sm font-medium">{children}</dd>
      </div>
    </div>
  );
}

function SideInfo({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-accent">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-sm font-medium">{children}</dd>
      </div>
    </div>
  );
}
