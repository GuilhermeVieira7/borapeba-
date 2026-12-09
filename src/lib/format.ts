import type { EventPrice } from "@/types";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function formatPrice(price: EventPrice, { long = false } = {}) {
  if (price.type === "free") return long ? "Entrada gratuita" : "Grátis";
  return long ? `A partir de ${currency.format(price.from)}` : currency.format(price.from);
}

const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
const weekdayLong = new Intl.DateTimeFormat("pt-BR", { weekday: "long" });
const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
const full = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });
const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const clean = (s: string) => s.replace(".", "");

/** "sáb, 13 dez" */
export function formatShortDate(date: Date) {
  return `${clean(weekday.format(date))}, ${clean(dayMonth.format(date))}`;
}

export function formatLongDate(date: Date) {
  const s = full.format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatWeekday(date: Date) {
  const s = weekdayLong.format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatClock(timestamp: number) {
  return time.format(new Date(timestamp));
}

/** "Hoje", "Amanhã" ou a data curta. */
export function formatRelativeDay(date: Date, today: Date) {
  const diff = Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / 86_400_000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  return formatShortDate(date);
}

export function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "BP"
  );
}
