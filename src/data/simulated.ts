import type { Coordinates } from "@/types";

/** Pontos de demonstração para simular coordenadas sem acessar o GPS. */
export const SIMULATED_SPOTS: { id: string; label: string; coords: Coordinates }[] = [
  { id: "centro", label: "Centro", coords: { lat: -6.06934, lng: -49.90218 } },
  { id: "cidade-nova", label: "Cidade Nova", coords: { lat: -6.05812, lng: -49.89471 } },
  { id: "rio-verde", label: "Rio Verde", coords: { lat: -6.07893, lng: -49.88934 } },
  { id: "beira-rio", label: "Beira Rio", coords: { lat: -6.06511, lng: -49.91187 } },
  { id: "primavera", label: "Primavera", coords: { lat: -6.05276, lng: -49.88602 } },
  { id: "liberdade", label: "Liberdade", coords: { lat: -6.08312, lng: -49.90655 } },
];

export const ACCURACY_PRESETS = [
  { meters: 5, label: "GPS", hint: "Celular ao ar livre" },
  { meters: 35, label: "Wi-Fi", hint: "Redes próximas" },
  { meters: 600, label: "Antena", hint: "Rede móvel" },
  { meters: 4000, label: "IP", hint: "Provedor de internet" },
];

/** Gera um pequeno deslocamento aleatório para a demonstração parecer real. */
export function jitter(c: Coordinates, meters = 120): Coordinates {
  const dLat = ((Math.random() - 0.5) * 2 * meters) / 111_320;
  const dLng = ((Math.random() - 0.5) * 2 * meters) / (111_320 * Math.cos((c.lat * Math.PI) / 180));
  return { lat: +(c.lat + dLat).toFixed(6), lng: +(c.lng + dLng).toFixed(6) };
}
