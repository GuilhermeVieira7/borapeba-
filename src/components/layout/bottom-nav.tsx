"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "@/providers/session-provider";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

/** Barra inferior fixa no estilo de aplicativos nativos (oculta no desktop). */
export function BottomNav() {
  const pathname = usePathname();
  const { favorites } = useSession();

  if (pathname.startsWith("/perfil/selfie") || pathname.startsWith("/treinamento/conscientizacao")) return null;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-background/85 pb-[var(--safe-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid h-[var(--nav-height)] max-w-lg grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href} className="relative">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors active:scale-95",
                  active ? "text-foreground" : "text-subtle hover:text-muted",
                )}
              >
                <span className="relative">
                  <Icon
                    className={cn("size-[22px] transition-transform duration-300", active && "-translate-y-0.5 text-accent")}
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden
                  />
                  {item.href === "/favoritos" && favorites.length > 0 && (
                    <span className="absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.625rem] font-semibold text-white">
                      {favorites.length}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
              {active && (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
