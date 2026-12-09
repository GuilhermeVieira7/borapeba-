/**
 * Tipos da demonstração supervisionada (compartilhados entre cliente e servidor).
 *
 * A demonstração é o único fluxo do Bora Peba que transmite dados ao servidor, e só
 * depois de um consentimento específico da pessoa participante. Tudo fica em
 * armazenamento privado e temporário e expira junto com a atividade.
 */

/** Situação de cada permissão, do ponto de vista do painel do professor. */
export type PermissionState =
  /** A pessoa autorizou no app e o navegador liberou. */
  | "concedida"
  /** A pessoa não autorizou no app (o navegador nem chegou a perguntar). */
  | "recusada"
  /** A pessoa autorizou no app, mas recusou ou bloqueou no navegador. */
  | "bloqueada"
  /** O aparelho ou o navegador não oferece o recurso, ou houve falha. */
  | "indisponivel"
  /** Dado fictício, sem pedir permissão. */
  | "simulada";

export const PERMISSION_STATES: PermissionState[] = ["concedida", "recusada", "bloqueada", "indisponivel", "simulada"];

export const PERMISSION_LABELS: Record<PermissionState, string> = {
  concedida: "Concedida",
  recusada: "Recusada no app",
  bloqueada: "Bloqueada no navegador",
  indisponivel: "Indisponível",
  simulada: "Simulada",
};

export interface SharedLocation {
  lat: number;
  lng: number;
  /** Precisão estimada, em metros. */
  accuracy: number;
}

/** Consentimentos registrados no momento do envio. */
export interface Consent {
  camera: boolean;
  localizacao: boolean;
  /** Obrigatório: sem ele nada é enviado. */
  transmissao: true;
  /** Momento em que a pessoa marcou as autorizações (ISO 8601). */
  aceitoEm: string;
}

/** Corpo enviado pelo participante, somente após tocar em "Enviar ao professor". */
export interface SubmissionInput {
  codigo: string;
  apelido?: string;
  simulado: boolean;
  consentimento: Consent;
  permissoes: { camera: PermissionState; localizacao: PermissionState };
  /** JPEG em data URL. Ausente se a câmera não foi autorizada ou se é simulação. */
  foto?: string;
  localizacao?: SharedLocation;
  /** Horário da captura da foto no aparelho (ISO 8601). */
  capturadaEm?: string;
}

/** Registro guardado no servidor (a foto fica em uma chave separada). */
export interface SubmissionRecord {
  id: string;
  apelido: string | null;
  recebidoEm: string;
  capturadaEm: string | null;
  simulado: boolean;
  consentimento: Consent;
  permissoes: { camera: PermissionState; localizacao: PermissionState };
  temFoto: boolean;
  localizacao: SharedLocation | null;
  /** SHA-256 do token que permite à própria pessoa apagar o envio. Nunca sai do servidor. */
  tokenExclusaoHash: string;
}

/** Versão do registro que o painel recebe. */
export type SubmissionView = Omit<SubmissionRecord, "tokenExclusaoHash"> & {
  /** Endereço da foto: rota autenticada ou imagem fictícia. */
  fotoUrl: string | null;
};

export interface Activity {
  id: string;
  codigo: string;
  titulo: string;
  iniciadaEm: string;
  /** Depois deste horário todos os dados expiram automaticamente. */
  expiraEm: string;
}

export interface PanelData {
  atividade: Activity | null;
  envios: SubmissionView[];
  armazenamento: StorageInfo;
  geradoEm: string;
}

export interface StorageInfo {
  tipo: "redis" | "memoria" | "indisponivel";
  descricao: string;
}

export const ACTIVITY_DURATIONS = [30, 60, 90, 120, 180, 240] as const;
export const MAX_PHOTO_BYTES = 350_000;
export const MAX_SUBMISSIONS_PER_ACTIVITY = 300;
