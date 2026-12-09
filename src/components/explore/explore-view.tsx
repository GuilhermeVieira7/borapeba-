"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { List, Map as MapIcon, Search, SearchX, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CATEGORY_MAP, isCategoryId } from "@/data/categories";
import { useEvents } from "@/hooks/use-events";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/utils";
import type { CategoryId, ResolvedEvent } from "@/types";
import { CategoryChips } from "@/components/events/category-nav";
import { EventCard, EventCardSkeleton } from "@/components/events/event-card";
import { StylizedMap } from "@/components/map/stylized-map";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

type When = "todos" | "hoje" | "fim-de-semana" | "semana";
type Sort = "data" | "distancia" | "preco";

const WHEN_OPTIONS: { id: When; label: string }[] = [
  { id: "todos", label: "Qualquer data" },
  { id: "hoje", label: "Hoje e amanhã" },
  { id: "fim-de-semana", label: "Fim de semana" },
  { id: "semana", label: "Próximos 7 dias" },
];

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function matches(event: ResolvedEvent, query: string) {
  if (!query) return true;
  const haystack = normalize(
    [event.title, event.tagline, event.neighborhood, event.venue, CATEGORY_MAP[event.category].label, ...event.tags].join(" "),
  );
  return normalize(query)
    .split(/\s+/)
    .every((term) => haystack.includes(term));
}

export function ExploreView() {
  const router = useRouter();
  const params = useSearchParams();
  const events = useEvents();
  const today = useToday();

  const initialCategory = params.get("categoria");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState<CategoryId | null>(isCategoryId(initialCategory) ? initialCategory : null);
  const [when, setWhen] = useState<When>("todos");
  const [sort, setSort] = useState<Sort>("data");
  const [view, setView] = useState<"lista" | "mapa">("lista");
  const [selected, setSelected] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const hasDistance = !!events?.some((e) => e.distanceKm !== undefined);

  const syncUrl = (next: { q?: string; categoria?: CategoryId | null }) => {
    const sp = new URLSearchParams(params.toString());
    const q = next.q ?? query;
    const c = next.categoria !== undefined ? next.categoria : category;
    if (q) sp.set("q", q);
    else sp.delete("q");
    if (c) sp.set("categoria", c);
    else sp.delete("categoria");
    router.replace(`/explorar${sp.size ? `?${sp}` : ""}`, { scroll: false });
  };

  const results = useMemo(() => {
    if (!events || !today) return null;
    const dayMs = 86_400_000;
    const list = events.filter((e) => {
      if (category === "gratuitos" ? e.price.type !== "free" : category && e.category !== category) return false;
      const days = Math.floor((e.date.getTime() - today.getTime()) / dayMs);
      if (when === "hoje" && days > 1) return false;
      if (when === "fim-de-semana" && !e.isWeekend) return false;
      if (when === "semana" && days > 7) return false;
      return matches(e, deferredQuery.trim());
    });
    if (sort === "distancia" && hasDistance) list.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    if (sort === "preco")
      list.sort((a, b) => (a.price.type === "free" ? 0 : a.price.from) - (b.price.type === "free" ? 0 : b.price.from));
    return list;
  }, [events, today, category, when, deferredQuery, sort, hasDistance]);

  const selectedEvent = results?.find((e) => e.slug === selected) ?? results?.[0];
  const filtersActive = !!query || !!category || when !== "todos";

  const clear = () => {
    setQuery("");
    setCategory(null);
    setWhen("todos");
    syncUrl({ q: "", categoria: null });
  };

  return (
    <div className="space-y-5 pt-5 lg:pt-8">
      <div className="space-y-4 px-5 lg:px-0">
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-4xl">Explorar</h1>
        <div className="relative">
          <label htmlFor="explorar-busca" className="sr-only">
            Buscar eventos
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            id="explorar-busca"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={() => syncUrl({ q: query })}
            onKeyDown={(e) => e.key === "Enter" && syncUrl({ q: query })}
            placeholder="Evento, bairro, estilo..."
            enterKeyHint="search"
            className="h-12 w-full rounded-2xl border border-border bg-surface pr-12 pl-12 text-[0.9375rem] outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-primary/60 focus:shadow-[0_0_0_4px_rgba(139,92,246,0.15)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                syncUrl({ q: "" });
              }}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface-3"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      <CategoryChips
        value={category}
        onChange={(c) => {
          setCategory(c);
          syncUrl({ categoria: c });
        }}
      />

      <div className="flex flex-wrap items-center gap-2 px-5 lg:px-0">
        <label className="sr-only" htmlFor="filtro-data">
          Quando
        </label>
        <select
          id="filtro-data"
          value={when}
          onChange={(e) => setWhen(e.target.value as When)}
          className="h-9 rounded-full border border-border-strong bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
        >
          {WHEN_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="ordenar">
          Ordenar por
        </label>
        <select
          id="ordenar"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="h-9 rounded-full border border-border-strong bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="data">Mais próximos na data</option>
          <option value="distancia" disabled={!hasDistance}>
            Mais perto de mim{hasDistance ? "" : " (ative a região)"}
          </option>
          <option value="preco">Menor preço</option>
        </select>

        <div className="ml-auto flex rounded-full bg-surface p-1" role="radiogroup" aria-label="Modo de visualização">
          {(
            [
              { id: "lista", icon: List, label: "Lista" },
              { id: "mapa", icon: MapIcon, label: "Mapa" },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={view === v.id}
              onClick={() => setView(v.id)}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors",
                view === v.id ? "bg-surface-3 text-foreground" : "text-muted hover:text-foreground",
              )}
            >
              <v.icon className="size-3.5" aria-hidden />
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <p className="px-5 text-sm text-muted lg:px-0" aria-live="polite">
        {results ? `${results.length} ${results.length === 1 ? "evento encontrado" : "eventos encontrados"}` : "Carregando agenda..."}
      </p>

      {!results ? (
        <div className="grid gap-1 px-3 sm:grid-cols-2 lg:grid-cols-3 lg:px-0">
          {Array.from({ length: 6 }, (_, i) => (
            <EventCardSkeleton key={i} variant="horizontal" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="px-5 lg:px-0">
          <EmptyState
            icon={SearchX}
            title="Nada por aqui com esses filtros"
            description="Tente outro termo ou amplie a data. A agenda muda toda semana."
            action={
              filtersActive && (
                <Button variant="secondary" onClick={clear}>
                  Limpar filtros
                </Button>
              )
            }
          />
        </div>
      ) : view === "mapa" ? (
        <div className="grid gap-4 px-5 lg:grid-cols-[1.4fr_1fr] lg:px-0">
          <StylizedMap
            className="aspect-[4/3] rounded-3xl border border-border"
            markers={results.map((e) => ({ id: e.slug, coords: e.coords, category: e.category, label: e.title }))}
            selectedId={selectedEvent?.slug}
            onSelect={setSelected}
          />
          <AnimatePresence mode="wait">
            {selectedEvent && (
              <motion.div
                key={selectedEvent.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="self-start"
              >
                <EventCard event={selectedEvent} variant="wide" className="w-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <motion.ul layout className="grid gap-1 px-3 sm:grid-cols-2 lg:grid-cols-3 lg:px-0">
          {results.map((e) => (
            <motion.li key={e.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              <EventCard event={e} variant="horizontal" />
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
