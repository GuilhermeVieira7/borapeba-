"use client";

import { motion } from "framer-motion";
import { projectToMap } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { CategoryId, Coordinates } from "@/types";

export interface MapMarker {
  id: string;
  coords: Coordinates;
  category: CategoryId;
  label?: string;
}

interface StylizedMapProps {
  markers: MapMarker[];
  user?: { coords: Coordinates; accuracy: number; origin: "real" | "simulado" } | null;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  scanning?: boolean;
  decorative?: boolean;
  className?: string;
}

/** Largura aproximada do recorte do mapa, em metros (~0,085° de longitude). */
const MAP_WIDTH_M = 9400;

/**
 * Mapa vetorial estilizado de Parauapebas. Desenhado localmente:
 * não carrega blocos de mapa de terceiros nem envia coordenadas.
 */
export function StylizedMap({ markers, user, selectedId, onSelect, scanning, decorative, className }: StylizedMapProps) {
  const userPos = user ? projectToMap(user.coords) : null;
  const accuracyPct = user ? Math.min(60, Math.max(2.5, (user.accuracy / MAP_WIDTH_M) * 100)) : 0;

  return (
    <div
      className={cn("@container relative overflow-hidden bg-[#0c0c10]", className)}
      role={decorative ? undefined : "group"}
      aria-label={decorative ? undefined : "Mapa estilizado de Parauapebas com eventos"}
      aria-hidden={decorative || undefined}
    >
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#ffffff" strokeOpacity="0.035" vectorEffect="non-scaling-stroke" />
          </pattern>
          <radialGradient id="bp-glow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#bp-grid)" />
        <rect width="400" height="300" fill="url(#bp-glow)" />
        {/* Áreas verdes */}
        <path d="M300 230 C 330 210, 380 220, 400 250 L 400 300 L 290 300 Z" fill="#22C55E" fillOpacity="0.05" />
        <path d="M0 260 C 30 240, 70 250, 80 300 L 0 300 Z" fill="#22C55E" fillOpacity="0.05" />
        {/* Rio Parauapebas */}
        <path
          d="M-10 40 C 40 70, 60 110, 70 150 S 90 230, 60 310"
          fill="none"
          stroke="#6D5BD0"
          strokeOpacity="0.35"
          strokeWidth="9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {/* Vias principais */}
        <g fill="none" stroke="#ffffff" strokeLinecap="round" vectorEffect="non-scaling-stroke">
          <path d="M60 300 L 410 40" strokeOpacity="0.14" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <path d="M80 150 L 400 165" strokeOpacity="0.1" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d="M200 0 C 195 90, 205 200, 190 300" strokeOpacity="0.1" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d="M90 80 L 380 95" strokeOpacity="0.07" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M95 225 L 360 240" strokeOpacity="0.07" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M290 0 L 300 300" strokeOpacity="0.07" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M130 20 L 140 290" strokeOpacity="0.06" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>

      {!decorative && (
        <div className="pointer-events-none absolute inset-0 text-[0.625rem] font-medium tracking-wide text-white/25 uppercase select-none" aria-hidden>
          <span className="absolute top-[14%] left-[60%]">Novo Horizonte</span>
          <span className="absolute top-[34%] left-[58%]">Cidade Nova</span>
          <span className="absolute top-[52%] left-[34%]">Centro</span>
          <span className="absolute top-[48%] left-[6%] -rotate-[62deg] text-[#8f80e6]/50">Rio Parauapebas</span>
          <span className="absolute top-[64%] left-[64%]">Rio Verde</span>
          <span className="absolute top-[78%] left-[40%]">Liberdade</span>
        </div>
      )}

      {scanning && (
        <motion.div
          aria-hidden
          className="absolute top-1/2 left-1/2 size-[140%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgba(139,92,246,0.22) 40deg, transparent 70deg)" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3.2, ease: "linear", repeat: Infinity }}
        />
      )}

      {markers.map((m, i) => {
        const p = projectToMap(m.coords);
        if (!p.inside) return null;
        const selected = selectedId === m.id;
        const style = { left: `${p.x}%`, top: `${p.y}%` };
        const dot = (
          <>
            <span
              className="absolute inset-0 animate-ping-slow rounded-full bg-accent/60"
              style={{ animationDelay: `${(i % 6) * 0.4}s` }}
              aria-hidden
            />
            <span
              className={cn(
                "relative block rounded-full border-2 border-[#0c0c10] transition-all duration-300",
                selected ? "size-4 bg-white shadow-[0_0_0_4px_rgba(167,139,250,0.45)]" : "size-3 bg-accent",
              )}
            />
          </>
        );
        return onSelect ? (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelect(m.id)}
            aria-label={m.label ?? m.id}
            aria-pressed={selected}
            className="absolute z-10 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center"
            style={style}
          >
            <span className="relative grid place-items-center">{dot}</span>
          </button>
        ) : (
          <span key={m.id} className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center" style={style} aria-hidden>
            {dot}
          </span>
        );
      })}

      {user && userPos?.inside && (
        <motion.div
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${userPos.x}%`, top: `${userPos.y}%` }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          aria-hidden
        >
          <span
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/50 bg-primary/15"
            style={{ width: `${accuracyPct * 2}cqw`, height: `${accuracyPct * 2}cqw` }}
          />
          <span className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 animate-ping-slow rounded-full bg-primary/40" />
          <span className="relative block size-5 rounded-full border-[3px] border-white bg-primary shadow-[0_4px_20px_rgba(139,92,246,0.8)]" />
        </motion.div>
      )}
    </div>
  );
}
