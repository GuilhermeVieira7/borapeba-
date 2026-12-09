import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreView } from "@/components/explore/explore-view";
import { EventCardSkeleton } from "@/components/events/event-card";

export const metadata: Metadata = {
  title: "Explorar",
  description: "Busque eventos por categoria, data, preço e bairro em Parauapebas.",
};

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="grid gap-1 px-3 pt-24 sm:grid-cols-2 lg:grid-cols-3 lg:px-0">
          {Array.from({ length: 6 }, (_, i) => (
            <EventCardSkeleton key={i} variant="horizontal" />
          ))}
        </div>
      }
    >
      <ExploreView />
    </Suspense>
  );
}
