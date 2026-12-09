import { CalendarDays, Compass, Heart, House, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (pathname: string) => boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Início", icon: House, match: (p) => p === "/" || p.startsWith("/evento") },
  { href: "/explorar", label: "Explorar", icon: Compass, match: (p) => p.startsWith("/explorar") },
  {
    href: "/proximos",
    label: "Próximos",
    icon: CalendarDays,
    match: (p) => p.startsWith("/proximos") || p.startsWith("/perto-de-voce"),
  },
  { href: "/favoritos", label: "Favoritos", icon: Heart, match: (p) => p.startsWith("/favoritos") },
  { href: "/perfil", label: "Perfil", icon: UserRound, match: (p) => p.startsWith("/perfil") },
];
