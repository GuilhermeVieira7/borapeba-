import {
  Drama,
  Gift,
  Handshake,
  Martini,
  Music,
  Trophy,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { CategoryId } from "@/types";

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  shows: Music,
  gastronomia: UtensilsCrossed,
  esportes: Trophy,
  cultura: Drama,
  "vida-noturna": Martini,
  familia: Users,
  networking: Handshake,
  gratuitos: Gift,
};

/** Tons discretos por categoria, usados em fundos de fallback e ícones. */
export const CATEGORY_TINT: Record<CategoryId, string> = {
  shows: "from-violet-600/50 to-fuchsia-700/30",
  gastronomia: "from-amber-600/40 to-rose-700/30",
  esportes: "from-emerald-600/40 to-teal-700/30",
  cultura: "from-sky-600/40 to-indigo-700/30",
  "vida-noturna": "from-indigo-600/50 to-violet-800/30",
  familia: "from-lime-600/35 to-emerald-700/30",
  networking: "from-cyan-600/40 to-blue-700/30",
  gratuitos: "from-green-600/40 to-emerald-800/30",
};
