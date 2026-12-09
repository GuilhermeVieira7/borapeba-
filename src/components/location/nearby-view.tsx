"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  FlaskConical,
  Loader2,
  LocateFixed,
  Map as MapIcon,
  MapPinOff,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useEvents } from "@/hooks/use-events";
import { useGeolocation } from "@/hooks/use-geolocation";
import { describeAccuracy, formatCoordinate, formatDistance } from "@/lib/geo";
import { useSession } from "@/providers/session-provider";
import type { Coordinates } from "@/types";
import { Button } from "@/components/ui/button";
import { OriginBadge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EventCard } from "@/components/events/event-card";
import { StylizedMap } from "@/components/map/stylized-map";
import { CitySelectorDialog } from "./city-selector";
import { LocationConsentDialog } from "./location-consent-dialog";
import { SimulatedLocationPanel } from "./simulated-location-panel";

export function NearbyView() {
  const session = useSession();
  const { location, training, setLocation, logPermission, setTrainingStep, city } = session;
  const events = useEvents();
  const geo = useGeolocation();
  const [consentOpen, setConsentOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [simOpen, setSimOpen] = useState(false);
  const [declined, setDeclined] = useState(false);

  const simulatedOnly = training.active && training.dataMode === "simulado";

  const nearest = useMemo(
    () =>
      events && location
        ? [...events].sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0)).slice(0, 6)
        : null,
    [events, location],
  );

  const markStep = (value: "concluida" | "pulada") => {
    if (training.active) setTrainingStep("locationStep", value);
  };

  const applySimulated = (v: { coords: Coordinates; accuracy: number; label: string }) => {
    setLocation({ ...v, origin: "simulado", capturedAt: Date.now() });
    logPermission("localizacao", "simulada", "Coordenadas de demonstração escolhidas no app");
    markStep("concluida");
    setSimOpen(false);
  };

  const accept = async () => {
    setConsentOpen(false);
    setDeclined(false);
    if (simulatedOnly) {
      setSimOpen(true);
      return;
    }
    const { result, status } = await geo.request();
    if (result) {
      setLocation({ ...result, origin: "real", capturedAt: Date.now(), label: "Sua posição atual" });
      logPermission("localizacao", "concedida", "Leitura única via navegador");
      markStep("concluida");
    } else {
      logPermission(
        "localizacao",
        status === "denied" ? "recusada-no-navegador" : "indisponivel",
        status === "denied" ? "Bloqueada no pedido do navegador" : "Navegador não forneceu a posição",
      );
    }
  };

  const decline = () => {
    setConsentOpen(false);
    setDeclined(true);
    logPermission("localizacao", "recusada-no-app", "Recusada na explicação do app");
    markStep("pulada");
  };

  const failed = ["denied", "unavailable", "timeout", "insecure"].includes(geo.status);

  return (
    <div className="space-y-8 pt-5 lg:pt-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
        <header className="space-y-3 px-5 lg:px-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-accent">
            <LocateFixed className="size-3.5" aria-hidden /> Perto de você
          </span>
          <h1 className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
            Descubra o que acontece perto de você
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted">
            Encontre experiências na sua região e personalize suas recomendações de acordo com sua localização.
          </p>

          <AnimatePresence mode="wait">
            {location ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3 pt-3"
              >
                <div className="rounded-2xl border border-green-500/25 bg-green-500/[0.06] p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-400" aria-hidden />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">Região personalizada</p>
                        <OriginBadge origin={location.origin} />
                      </div>
                      <p className="font-mono text-xs text-muted">
                        {formatCoordinate(location.coords.lat, "lat")} · {formatCoordinate(location.coords.lng, "lng")} · ±
                        {Math.round(location.accuracy)} m
                      </p>
                      <p className="text-xs text-muted">{describeAccuracy(location.accuracy)}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setLocation(null)}>
                    <RotateCcw /> Remover localização
                  </Button>
                  {training.active && (
                    <Button size="sm" asChild>
                      <Link href={training.photoStep === "pendente" ? "/perfil/selfie" : "/treinamento/conscientizacao"}>
                        Continuar
                      </Link>
                    </Button>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="choose" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2.5 pt-3">
                <Button size="lg" block className="sm:w-auto" onClick={() => setConsentOpen(true)} disabled={geo.status === "requesting"}>
                  {geo.status === "requesting" ? <Loader2 className="animate-spin" /> : <LocateFixed />}
                  {geo.status === "requesting" ? "Obtendo posição..." : "Utilizar minha localização"}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  block
                  className="sm:ml-2 sm:w-auto"
                  onClick={() => {
                    setCityOpen(true);
                  }}
                >
                  <MapIcon /> Selecionar cidade manualmente
                </Button>
                <button
                  type="button"
                  onClick={() => setSimOpen(true)}
                  className="flex items-center gap-1.5 pt-1 text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
                >
                  <FlaskConical className="size-4" aria-hidden />
                  Usar posição demonstrativa (sem permissão)
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {(failed || declined) && !location && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
                role="status"
              >
                <div className="mt-2 flex gap-3 rounded-2xl border border-border bg-surface p-4 text-sm">
                  {declined ? (
                    <MapPinOff className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
                  ) : (
                    <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden />
                  )}
                  <div className="space-y-1">
                    <p className="font-medium">{declined ? "Tudo certo, sem localização." : geo.error}</p>
                    <p className="text-muted">
                      {declined
                        ? `Seguimos mostrando a agenda de ${city}. Você pode mudar de ideia quando quiser.`
                        : geo.status === "denied"
                          ? "Para liberar depois, toque no cadeado ao lado do endereço do site e permita a localização. Ou escolha a cidade manualmente."
                          : "Você pode tentar de novo ou escolher a cidade manualmente."}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <div className="relative mx-5 overflow-hidden rounded-3xl border border-border lg:mx-0">
          <StylizedMap
            className="aspect-[4/3.4] sm:aspect-[16/11]"
            markers={(events ?? []).map((e) => ({ id: e.slug, coords: e.coords, category: e.category, label: e.title }))}
            user={location ? { coords: location.coords, accuracy: location.accuracy, origin: location.origin } : null}
            scanning={!location}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-xs text-white/80">
            <span>{events ? `${events.length} eventos no mapa` : "Carregando eventos..."}</span>
            {location && <OriginBadge origin={location.origin} />}
          </div>
        </div>
      </div>

      {nearest && (
        <section className="space-y-3" aria-labelledby="mais-perto">
          <h2 id="mais-perto" className="px-5 text-lg font-semibold lg:px-0">
            Mais perto de você
          </h2>
          <div className="grid gap-1 px-3 sm:grid-cols-2 lg:grid-cols-3 lg:px-0">
            {nearest.map((e) => (
              <div key={e.slug} className="relative">
                <EventCard event={e} variant="horizontal" />
                <span className="sr-only">a {formatDistance(e.distanceKm ?? 0)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <LocationConsentDialog
        open={consentOpen}
        onOpenChange={setConsentOpen}
        simulated={simulatedOnly}
        onAccept={accept}
        onDecline={decline}
      />
      <CitySelectorDialog
        open={cityOpen}
        onOpenChange={setCityOpen}
        onSelected={() => {
          logPermission("localizacao", "recusada-no-app", "Pessoa preferiu escolher a cidade manualmente");
          markStep("pulada");
        }}
      />
      <Dialog open={simOpen} onOpenChange={setSimOpen}>
        <DialogContent>
          <DialogTitle>Posição demonstrativa</DialogTitle>
          <DialogDescription>
            Escolha um ponto e a precisão. Nenhuma permissão é pedida e o GPS não é usado. Serve para ver, na prática, o
            nível de detalhe que um aplicativo pode receber.
          </DialogDescription>
          <div className="mt-5">
            <SimulatedLocationPanel onConfirm={applySimulated} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
