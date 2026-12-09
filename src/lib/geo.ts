import type { Coordinates } from "@/types";

/** Centro aproximado de Parauapebas (PA). */
export const PARAUAPEBAS_CENTER: Coordinates = { lat: -6.0676, lng: -49.9025 };

/** Recorte usado pelo mapa estilizado. */
export const MAP_BOUNDS = {
  north: -6.035,
  south: -6.1,
  west: -49.945,
  east: -49.86,
};

/** Distância em km entre dois pontos (fórmula de Haversine). */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Converte coordenadas em posição percentual no mapa (0–100). */
export function projectToMap({ lat, lng }: Coordinates) {
  const x = ((lng - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * 100;
  const y = ((MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * 100;
  return { x, y, inside: x >= 0 && x <= 100 && y >= 0 && y <= 100 };
}

export function formatCoordinate(value: number, axis: "lat" | "lng") {
  const hemisphere = axis === "lat" ? (value < 0 ? "S" : "N") : value < 0 ? "O" : "L";
  return `${Math.abs(value).toFixed(6)}° ${hemisphere}`;
}

/** Traduz a precisão em metros para algo que qualquer pessoa entende. */
export function describeAccuracy(meters: number) {
  if (meters <= 15) return "Precisão de GPS: identifica o prédio ou a casa.";
  if (meters <= 60) return "Precisão de quarteirão: identifica a rua e a quadra.";
  if (meters <= 500) return "Precisão de bairro: identifica a vizinhança.";
  if (meters <= 5000) return "Precisão de região: identifica a parte da cidade.";
  return "Precisão de cidade: identifica apenas o município.";
}

export function formatDistance(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(km < 10 ? 1 : 0).replace(".", ",")} km`;
}
