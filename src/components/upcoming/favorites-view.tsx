"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useEvents } from "@/hooks/use-events";
import { useSession } from "@/providers/session-provider";
import { EventCard, EventCardSkeleton } from "@/components/events/event-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export function FavoritesView() {
  const events = useEvents();
  const { favorites } = useSession();
  const list = events ? favorites.map((slug) => events.find((e) => e.slug === slug)).filter((e) => !!e) : null;

  return (
    <div className="space-y-6 pt-5 lg:pt-8">
      <header className="space-y-1 px-5 lg:px-0">
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-4xl">Favoritos</h1>
        <p className="text-muted">Os eventos que você salvou nesta sessão.</p>
      </header>

      {!list ? (
        <div className="grid gap-1 px-3 sm:grid-cols-2 lg:px-0">
          <EventCardSkeleton variant="horizontal" />
          <EventCardSkeleton variant="horizontal" />
        </div>
      ) : list.length === 0 ? (
        <div className="px-5 lg:px-0">
          <EmptyState
            icon={Heart}
            title="Nenhum favorito ainda"
            description="Toque no coração de qualquer evento para guardar aqui e montar seu roteiro."
            action={
              <Button asChild>
                <Link href="/explorar">Explorar eventos</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="grid gap-1 px-3 sm:grid-cols-2 lg:px-0">
          <AnimatePresence initial={false}>
            {list.map((e) => (
              <motion.li
                key={e.slug}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.18 } }}
              >
                <EventCard event={e} variant="horizontal" />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      <p className="px-5 text-xs text-subtle lg:px-0">
        Favoritos ficam só na memória desta aba e são apagados quando você fecha o app ou encerra a sessão.
      </p>
    </div>
  );
}
