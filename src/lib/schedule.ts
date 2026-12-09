import type { Coordinates, EventItem, ResolvedEvent } from "@/types";
import { distanceKm } from "./geo";

const WEEKEND_INDEX = { sex: 5, sab: 6, dom: 0 } as const;

/** Sexta-feira do fim de semana corrente (se hoje é sex/sáb/dom) ou do próximo. */
export function upcomingFriday(today: Date) {
  const d = new Date(today);
  const day = d.getDay();
  const back = day === 5 ? 0 : day === 6 ? 1 : day === 0 ? 2 : -((5 - day + 7) % 7);
  d.setDate(d.getDate() - back);
  return d;
}

export function resolveEventDate(event: EventItem, today: Date) {
  if (event.when.type === "in") {
    const d = new Date(today);
    d.setDate(d.getDate() + event.when.days);
    return d;
  }
  const friday = upcomingFriday(today);
  const offset = { 5: 0, 6: 1, 0: 2 }[WEEKEND_INDEX[event.when.day]];
  const d = new Date(friday);
  d.setDate(d.getDate() + offset);
  if (d < today) d.setDate(d.getDate() + 7);
  return d;
}

export function resolveEvents(events: EventItem[], today: Date, origin?: Coordinates | null): ResolvedEvent[] {
  return events
    .map((event) => {
      const date = resolveEventDate(event, today);
      const [h, m] = event.startTime.split(":").map(Number);
      date.setHours(h, m, 0, 0);
      const weekday = date.getDay();
      const daysAway = Math.round((date.getTime() - today.getTime()) / 86_400_000);
      return {
        ...event,
        date,
        isoDate: date.toISOString(),
        isWeekend: (weekday === 5 || weekday === 6 || weekday === 0) && daysAway <= 7,
        distanceKm: origin ? distanceKm(origin, event.coords) : undefined,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}
