"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";
import { ACCURACY_PRESETS, SIMULATED_SPOTS, jitter } from "@/data/simulated";
import { describeAccuracy } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { Coordinates } from "@/types";
import { Button } from "@/components/ui/button";

/**
 * Simulação de coordenadas para o modo de treinamento/demonstração.
 * Mostra a precisão que um aplicativo poderia receber, sem tocar no GPS.
 */
export function SimulatedLocationPanel({
  onConfirm,
}: {
  onConfirm: (value: { coords: Coordinates; accuracy: number; label: string }) => void;
}) {
  const [spot, setSpot] = useState(SIMULATED_SPOTS[0].id);
  const [accuracy, setAccuracy] = useState(ACCURACY_PRESETS[0].meters);
  const current = SIMULATED_SPOTS.find((s) => s.id === spot) ?? SIMULATED_SPOTS[0];

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Ponto de partida simulado</legend>
        <div className="flex flex-wrap gap-2">
          {SIMULATED_SPOTS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={spot === s.id}
              onClick={() => setSpot(s.id)}
              className={cn(
                "h-9 rounded-full border px-3.5 text-sm transition-colors",
                spot === s.id ? "border-primary bg-primary/15 text-foreground" : "border-border-strong text-muted hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSpot(SIMULATED_SPOTS[Math.floor(Math.random() * SIMULATED_SPOTS.length)].id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-border-strong px-3.5 text-sm text-muted hover:text-foreground"
          >
            <Shuffle className="size-3.5" aria-hidden /> Sortear
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Precisão que o app receberia</legend>
        <div className="grid grid-cols-4 gap-2">
          {ACCURACY_PRESETS.map((p) => (
            <button
              key={p.meters}
              type="button"
              aria-pressed={accuracy === p.meters}
              onClick={() => setAccuracy(p.meters)}
              className={cn(
                "rounded-2xl border px-2 py-2.5 text-center transition-colors",
                accuracy === p.meters ? "border-primary bg-primary/12" : "border-border hover:bg-surface-2",
              )}
            >
              <span className="block text-sm font-semibold">{p.label}</span>
              <span className="block text-[0.6875rem] text-muted tabular-nums">±{p.meters >= 1000 ? `${p.meters / 1000} km` : `${p.meters} m`}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{describeAccuracy(accuracy)}</p>
      </fieldset>

      <Button
        block
        onClick={() => onConfirm({ coords: jitter(current.coords, Math.min(accuracy, 150)), accuracy, label: `${current.label} (simulado)` })}
      >
        Usar posição simulada
      </Button>
    </div>
  );
}
