"use client";

import { useEffect, useState } from "react";

export type BrowserPermissionState = "granted" | "denied" | "prompt" | "unsupported" | "checking";

/**
 * Lê o estado atual de uma permissão no navegador (Permissions API).
 * Apenas consulta: não dispara nenhum pedido de permissão.
 */
export function useBrowserPermission(name: "geolocation" | "camera") {
  const [state, setState] = useState<BrowserPermissionState>("checking");

  useEffect(() => {
    let status: PermissionStatus | null = null;
    let cancelled = false;
    const onChange = () => status && setState(status.state);

    if (!navigator.permissions?.query) {
      queueMicrotask(() => setState("unsupported"));
      return;
    }
    navigator.permissions
      .query({ name: name as PermissionName })
      .then((s) => {
        if (cancelled) return;
        status = s;
        setState(s.state);
        s.addEventListener("change", onChange);
      })
      .catch(() => !cancelled && setState("unsupported"));

    return () => {
      cancelled = true;
      status?.removeEventListener("change", onChange);
    };
  }, [name]);

  return state;
}

export const BROWSER_STATE_LABEL: Record<BrowserPermissionState, string> = {
  granted: "Permitida no navegador",
  denied: "Bloqueada no navegador",
  prompt: "O navegador vai perguntar",
  unsupported: "Estado não informado por este navegador",
  checking: "Verificando...",
};
