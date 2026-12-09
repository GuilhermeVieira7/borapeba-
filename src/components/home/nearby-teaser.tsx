import Link from "next/link";
import { ArrowRight, LocateFixed } from "lucide-react";
import { StylizedMap } from "@/components/map/stylized-map";
import { EVENTS } from "@/data/events";

/** Chamada para a experiência de descoberta por proximidade. */
export function NearbyTeaser() {
  return (
    <Link
      href="/perto-de-voce"
      className="group relative mx-5 block overflow-hidden rounded-3xl border border-border surface-gradient lg:mx-0"
    >
      <div className="grid items-center gap-0 sm:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10 p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-accent">
            <LocateFixed className="size-3.5" aria-hidden /> Perto de você
          </span>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance">
            Descubra o que acontece perto de você
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            Veja a distância até cada evento e receba sugestões do seu bairro. Você escolhe se compartilha a localização ou
            só a cidade.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            Personalizar minha região
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
        <div className="relative h-52 sm:h-full sm:min-h-64">
          <StylizedMap
            markers={EVENTS.slice(0, 9).map((e) => ({ id: e.slug, coords: e.coords, category: e.category }))}
            className="absolute inset-0"
            decorative
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent sm:bg-gradient-to-r" aria-hidden />
        </div>
      </div>
    </Link>
  );
}
