"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CitySelectorButton } from "@/components/location/city-selector";
import { UserAvatar } from "@/components/profile/user-avatar";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

/** Cabeçalho persistente: marca, cidade, navegação desktop, notificações e avatar. */
export function AppHeader() {
  const pathname = usePathname();
  if (pathname.startsWith("/perfil/selfie") || pathname.startsWith("/treinamento/conscientizacao")) return null;

  return (
    <header className="pt-safe sticky top-0 z-40 border-b border-white/[0.06] bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 lg:px-8">
        <Link href="/" className="shrink-0 rounded-lg" aria-label="Bora Peba, página inicial">
          <Logo />
        </Link>

        <div className="ml-1 hidden h-6 w-px bg-border sm:block" aria-hidden />
        <CitySelectorButton className="hidden min-w-0 sm:inline-flex" />

        <nav aria-label="Navegação principal" className="mx-auto hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active ? "bg-surface-3 text-foreground" : "text-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <Link
            href="/notificacoes"
            className="relative grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
            aria-label="Notificações, 3 novas"
          >
            <Bell className="size-5" aria-hidden />
            <span className="absolute top-2 right-2.5 size-2 rounded-full bg-primary ring-2 ring-background" aria-hidden />
          </Link>
          <Link href="/perfil" className="rounded-full" aria-label="Seu perfil">
            <UserAvatar size={36} />
          </Link>
        </div>
      </div>
    </header>
  );
}
