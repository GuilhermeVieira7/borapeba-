"use client";

import { useSyncExternalStore } from "react";

/**
 * Data atual estável no cliente e `null` durante a pré-renderização.
 * Evita divergência de hidratação e mantém a agenda sempre relativa ao dia de hoje.
 */
let cached: { key: string; date: Date } | null = null;

function getSnapshot() {
  const now = new Date();
  const key = now.toDateString();
  if (!cached || cached.key !== key) {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    cached = { key, date };
  }
  return cached.date;
}

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
};

export function useToday(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

const noop = () => () => {};
/** `true` somente depois da hidratação. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
