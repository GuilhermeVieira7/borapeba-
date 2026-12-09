import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Combina classes condicionais resolvendo conflitos do Tailwind. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Pequeno atraso útil para simular latência em estados de carregamento. */
export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
