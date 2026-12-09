"use client";

import { useMemo } from "react";
import { EVENTS } from "@/data/events";
import { resolveEvents } from "@/lib/schedule";
import { useSession } from "@/providers/session-provider";
import { useToday } from "./use-today";
import type { ResolvedEvent } from "@/types";

/**
 * Agenda com datas resolvidas e distância (quando a pessoa compartilhou
 * localização e manteve a opção "mostrar distância" ativa).
 * Retorna `null` enquanto carrega, para exibir skeletons.
 */
export function useEvents(): ResolvedEvent[] | null {
  const today = useToday();
  const { location, privacy } = useSession();
  const origin = privacy.showDistance ? (location?.coords ?? null) : null;
  return useMemo(() => (today ? resolveEvents(EVENTS, today, origin) : null), [today, origin]);
}

export function useEvent(slug: string): ResolvedEvent | null | undefined {
  const events = useEvents();
  if (!events) return null;
  return events.find((e) => e.slug === slug);
}
