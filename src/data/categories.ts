import type { Category, CategoryId } from "@/types";

export const CATEGORIES: Category[] = [
  { id: "shows", label: "Shows e festas", short: "Shows", description: "Palco, pista e som alto." },
  { id: "gastronomia", label: "Gastronomia", short: "Comer", description: "Sabores do Pará e de longe." },
  { id: "esportes", label: "Esportes", short: "Esportes", description: "Corridas, trilhas e torneios." },
  { id: "cultura", label: "Cultura", short: "Cultura", description: "Arte, cinema, teatro e conversa." },
  { id: "vida-noturna", label: "Vida noturna", short: "Noite", description: "Bares, rooftops e after." },
  { id: "familia", label: "Família", short: "Família", description: "Programas para todas as idades." },
  { id: "networking", label: "Networking", short: "Networking", description: "Gente que faz a cidade crescer." },
  { id: "gratuitos", label: "Eventos gratuitos", short: "Grátis", description: "Bons programas sem gastar." },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  Category
>;

export function isCategoryId(value: string | null | undefined): value is CategoryId {
  return !!value && value in CATEGORY_MAP;
}
