"use client";

import { useCallback, useRef, useState } from "react";
import type { Coordinates } from "@/types";

export type GeoStatus = "idle" | "requesting" | "success" | "denied" | "unavailable" | "timeout" | "insecure";

export interface GeoResult {
  coords: Coordinates;
  accuracy: number;
}

export interface GeoOutcome {
  result: GeoResult | null;
  status: GeoStatus;
}

/**
 * Leitura pontual de localização.
 *
 * - Só deve ser chamada depois do consentimento explícito na interface.
 * - Usa `getCurrentPosition` (leitura única). Não há rastreamento contínuo.
 * - O resultado fica apenas na memória; quem chama decide se guarda na sessão.
 */
export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);

  const request = useCallback((): Promise<GeoOutcome> => {
    if (pending.current) return Promise.resolve({ result: null, status: "requesting" });

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setStatus("unavailable");
      setError("Este navegador não oferece acesso à localização.");
      return Promise.resolve({ result: null, status: "unavailable" });
    }
    if (!window.isSecureContext) {
      setStatus("insecure");
      setError("A localização só funciona em conexões seguras (HTTPS).");
      return Promise.resolve({ result: null, status: "insecure" });
    }

    pending.current = true;
    setStatus("requesting");
    setError(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          pending.current = false;
          setStatus("success");
          resolve({
            status: "success",
            result: {
              coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
              accuracy: pos.coords.accuracy,
            },
          });
        },
        (err) => {
          pending.current = false;
          let status: GeoStatus = "unavailable";
          if (err.code === err.PERMISSION_DENIED) {
            status = "denied";
            setError("O acesso à localização foi bloqueado no navegador.");
          } else if (err.code === err.TIMEOUT) {
            status = "timeout";
            setError("Demorou demais para obter sua posição. Tente em um local aberto.");
          } else {
            setError("Não foi possível determinar sua posição agora.");
          }
          setStatus(status);
          resolve({ result: null, status });
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
      );
    });
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  return { status, error, request, reset };
}
