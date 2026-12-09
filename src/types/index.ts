/** Tipos de domínio compartilhados por toda a aplicação. */

export type CategoryId =
  | "shows"
  | "gastronomia"
  | "esportes"
  | "cultura"
  | "vida-noturna"
  | "familia"
  | "networking"
  | "gratuitos";

export interface Category {
  id: CategoryId;
  label: string;
  short: string;
  description: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

/** Data relativa: resolvida no cliente para manter a agenda sempre atual. */
export type EventWhen =
  | { type: "weekend"; day: "sex" | "sab" | "dom" }
  | { type: "in"; days: number };

export type EventPrice = { type: "free"; note?: string } | { type: "paid"; from: number; note?: string };

export interface ScheduleItem {
  time: string;
  title: string;
  detail?: string;
}

export interface EventItem {
  slug: string;
  title: string;
  tagline: string;
  category: Exclude<CategoryId, "gratuitos">;
  tags: string[];
  when: EventWhen;
  startTime: string;
  endTime: string;
  venue: string;
  neighborhood: string;
  coords: Coordinates;
  price: EventPrice;
  cover: string;
  gallery: string[];
  description: string[];
  schedule: ScheduleItem[];
  info: { label: string; value: string }[];
  organizer: string;
  capacity?: string;
  featured?: boolean;
  isNew?: boolean;
}

/** Evento com data já resolvida em relação ao dia atual. */
export interface ResolvedEvent extends EventItem {
  date: Date;
  isoDate: string;
  isWeekend: boolean;
  distanceKm?: number;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  label: string;
  image: string;
  href: string;
}

/* ---------- Sessão e privacidade ---------- */

export type DataOrigin = "real" | "simulado";

export interface SessionLocation {
  coords: Coordinates;
  accuracy: number;
  origin: DataOrigin;
  label?: string;
  capturedAt: number;
}

export interface SessionPhoto {
  /** data URL mantida apenas em memória. Nunca é enviada nem gravada. */
  dataUrl: string;
  origin: DataOrigin;
  capturedAt: number;
}

export type PermissionName = "localizacao" | "camera";

export type PermissionOutcome =
  | "concedida" // navegador autorizou após consentimento no app
  | "recusada-no-app" // pessoa recusou na explicação do app
  | "recusada-no-navegador" // navegador negou ou pessoa bloqueou
  | "simulada" // fluxo concluído com dados de demonstração
  | "indisponivel"; // recurso inexistente, contexto inseguro etc.

export interface PermissionEvent {
  id: string;
  permission: PermissionName;
  outcome: PermissionOutcome;
  at: number;
  detail?: string;
}

export type TrainingDataMode = "real" | "simulado";

export interface TrainingState {
  active: boolean;
  dataMode: TrainingDataMode;
  startedAt: number | null;
  locationStep: "pendente" | "concluida" | "pulada";
  photoStep: "pendente" | "concluida" | "pulada";
}
