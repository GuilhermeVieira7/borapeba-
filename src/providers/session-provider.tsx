"use client";

/**
 * Estado da sessão do Bora Peba.
 *
 * Tudo aqui vive apenas na memória da aba (React state). Não há
 * localStorage, sessionStorage, cookies, IndexedDB nem envio para servidor.
 * Fechar a aba ou chamar `endSession()` apaga todos os dados.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type {
  CategoryId,
  PermissionEvent,
  PermissionName,
  PermissionOutcome,
  SessionLocation,
  SessionPhoto,
  TrainingDataMode,
  TrainingState,
} from "@/types";

export interface NotificationPrefs {
  weekly: boolean;
  favorites: boolean;
  nearby: boolean;
}

export interface PrivacyPrefs {
  personalized: boolean;
  showDistance: boolean;
}

export interface SessionState {
  displayName: string;
  city: string;
  interests: CategoryId[];
  favorites: string[];
  notifications: NotificationPrefs;
  privacy: PrivacyPrefs;
  location: SessionLocation | null;
  photo: SessionPhoto | null;
  permissionLog: PermissionEvent[];
  training: TrainingState;
  sessionStartedAt: number | null;
}

const initialTraining: TrainingState = {
  active: false,
  dataMode: "simulado",
  startedAt: null,
  locationStep: "pendente",
  photoStep: "pendente",
};

const initialState: SessionState = {
  displayName: "Visitante",
  city: "Parauapebas, PA",
  interests: ["shows", "gastronomia", "cultura"],
  favorites: [],
  notifications: { weekly: true, favorites: true, nearby: false },
  privacy: { personalized: true, showDistance: true },
  location: null,
  photo: null,
  permissionLog: [],
  training: initialTraining,
  sessionStartedAt: null,
};

type Action =
  | { type: "touch"; at: number }
  | { type: "set-name"; name: string }
  | { type: "set-city"; city: string }
  | { type: "toggle-interest"; id: CategoryId }
  | { type: "toggle-favorite"; slug: string }
  | { type: "set-notifications"; prefs: Partial<NotificationPrefs> }
  | { type: "set-privacy"; prefs: Partial<PrivacyPrefs> }
  | { type: "set-location"; location: SessionLocation | null }
  | { type: "set-photo"; photo: SessionPhoto | null }
  | { type: "log-permission"; event: PermissionEvent }
  | { type: "start-training"; dataMode: TrainingDataMode; at: number }
  | { type: "training-step"; step: "locationStep" | "photoStep"; value: TrainingState["locationStep"] }
  | { type: "reset" };

function reducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case "touch":
      return state.sessionStartedAt ? state : { ...state, sessionStartedAt: action.at };
    case "set-name":
      return { ...state, displayName: action.name.slice(0, 40) };
    case "set-city":
      return { ...state, city: action.city };
    case "toggle-interest":
      return {
        ...state,
        interests: state.interests.includes(action.id)
          ? state.interests.filter((i) => i !== action.id)
          : [...state.interests, action.id],
      };
    case "toggle-favorite":
      return {
        ...state,
        favorites: state.favorites.includes(action.slug)
          ? state.favorites.filter((s) => s !== action.slug)
          : [action.slug, ...state.favorites],
      };
    case "set-notifications":
      return { ...state, notifications: { ...state.notifications, ...action.prefs } };
    case "set-privacy":
      return { ...state, privacy: { ...state.privacy, ...action.prefs } };
    case "set-location":
      return { ...state, location: action.location };
    case "set-photo":
      return { ...state, photo: action.photo };
    case "log-permission":
      return { ...state, permissionLog: [...state.permissionLog, action.event] };
    case "start-training":
      return {
        ...state,
        location: null,
        photo: null,
        permissionLog: [],
        training: { ...initialTraining, active: true, dataMode: action.dataMode, startedAt: action.at },
      };
    case "training-step":
      return { ...state, training: { ...state.training, [action.step]: action.value } };
    case "reset":
      return { ...initialState, sessionStartedAt: Date.now() };
    default:
      return state;
  }
}

interface SessionContextValue extends SessionState {
  setDisplayName: (name: string) => void;
  setCity: (city: string) => void;
  toggleInterest: (id: CategoryId) => void;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  setNotifications: (prefs: Partial<NotificationPrefs>) => void;
  setPrivacy: (prefs: Partial<PrivacyPrefs>) => void;
  setLocation: (location: SessionLocation | null) => void;
  setPhoto: (photo: SessionPhoto | null) => void;
  logPermission: (permission: PermissionName, outcome: PermissionOutcome, detail?: string) => void;
  startTraining: (dataMode: TrainingDataMode) => void;
  setTrainingStep: (step: "locationStep" | "photoStep", value: TrainingState["locationStep"]) => void;
  touch: () => void;
  /** Apaga todos os dados da sessão e volta ao estado inicial. */
  endSession: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

let eventCounter = 0;

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const isFavorite = useCallback((slug: string) => state.favorites.includes(slug), [state.favorites]);

  const actions = useMemo(
    () => ({
      setDisplayName: (name: string) => dispatch({ type: "set-name", name }),
      setCity: (city: string) => dispatch({ type: "set-city", city }),
      toggleInterest: (id: CategoryId) => dispatch({ type: "toggle-interest", id }),
      toggleFavorite: (slug: string) => dispatch({ type: "toggle-favorite", slug }),
      setNotifications: (prefs: Partial<NotificationPrefs>) => dispatch({ type: "set-notifications", prefs }),
      setPrivacy: (prefs: Partial<PrivacyPrefs>) => dispatch({ type: "set-privacy", prefs }),
      setLocation: (location: SessionLocation | null) => dispatch({ type: "set-location", location }),
      setPhoto: (photo: SessionPhoto | null) => dispatch({ type: "set-photo", photo }),
      logPermission: (permission: PermissionName, outcome: PermissionOutcome, detail?: string) =>
        dispatch({
          type: "log-permission",
          event: { id: `p${++eventCounter}`, permission, outcome, detail, at: Date.now() },
        }),
      startTraining: (dataMode: TrainingDataMode) => dispatch({ type: "start-training", dataMode, at: Date.now() }),
      setTrainingStep: (step: "locationStep" | "photoStep", value: TrainingState["locationStep"]) =>
        dispatch({ type: "training-step", step, value }),
      touch: () => dispatch({ type: "touch", at: Date.now() }),
      endSession: () => dispatch({ type: "reset" }),
    }),
    [],
  );

  // Marca o início da sessão (usado na linha do tempo do painel educativo).
  useEffect(() => actions.touch(), [actions]);

  const value = useMemo(() => ({ ...state, ...actions, isFavorite }), [state, actions, isFavorite]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession precisa estar dentro de <SessionProvider>.");
  return ctx;
}
