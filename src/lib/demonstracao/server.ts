import "server-only";

import { randomBytes, randomUUID } from "node:crypto";
import { hashToken, randomToken } from "./auth";
import {
  MAX_PHOTO_BYTES,
  PERMISSION_STATES,
  type Activity,
  type PermissionState,
  type SharedLocation,
  type SubmissionRecord,
  type SubmissionView,
} from "./types";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Id estável da atividade padrão (sempre ativa quando o professor não inicia uma). */
export const DEFAULT_ACTIVITY_ID = "demo-aberta";
const DEFAULT_ACTIVITY_HOURS = 6;

/**
 * Atividade padrão, sempre disponível, para a demonstração funcionar sem o professor
 * precisar iniciar nada e sem configuração. Tem código vazio (entrada sem código) e uma
 * janela de expiração rolante; cada envio ainda expira pelo seu próprio TTL.
 */
export function defaultActivity(): Activity {
  const now = Date.now();
  return {
    id: DEFAULT_ACTIVITY_ID,
    codigo: "",
    titulo: "Demonstração de segurança da informação",
    iniciadaEm: new Date(now).toISOString(),
    expiraEm: new Date(now + DEFAULT_ACTIVITY_HOURS * 3_600_000).toISOString(),
  };
}

/** Atividade iniciada pelo professor, se houver; caso contrário, a padrão sempre ativa. */
export async function effectiveActivity(store: { getActivity(): Promise<Activity | null> }): Promise<Activity> {
  return (await store.getActivity()) ?? defaultActivity();
}

export function newActivity(minutes: number, titulo: string): Activity {
  const bytes = randomBytes(6);
  const codigo = [...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
  const now = Date.now();
  return {
    id: randomUUID(),
    codigo,
    titulo,
    iniciadaEm: new Date(now).toISOString(),
    expiraEm: new Date(now + minutes * 60_000).toISOString(),
  };
}

export const normalizeCode = (value: unknown) =>
  typeof value === "string" ? value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) : "";

export function toView(record: SubmissionRecord): SubmissionView {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { tokenExclusaoHash, ...rest } = record;
  return {
    ...rest,
    fotoUrl: record.simulado
      ? "/images/selfie-demo.svg"
      : record.temFoto
        ? `/api/demonstracao/professor/fotos/${record.id}`
        : null,
  };
}

/* ---------- Validação do envio do participante ---------- */

type Result = { ok: true; record: SubmissionRecord; photo: string | null; token: string } | { ok: false; erro: string };

const isPermission = (v: unknown): v is PermissionState => PERMISSION_STATES.includes(v as PermissionState);
const isIsoDate = (v: unknown) => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));

function parseLocation(v: unknown): SharedLocation | null {
  if (!v || typeof v !== "object") return null;
  const { lat, lng, accuracy } = v as Record<string, unknown>;
  if (typeof lat !== "number" || typeof lng !== "number" || typeof accuracy !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat: +lat.toFixed(6), lng: +lng.toFixed(6), accuracy: Math.max(0, Math.min(100_000, Math.round(accuracy))) };
}

/** Aceita só JPEG em base64 com assinatura válida e tamanho limitado. */
function parsePhoto(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(v);
  if (!match) return null;
  const bytes = Buffer.from(match[1], "base64");
  if (bytes.length > MAX_PHOTO_BYTES || bytes.length < 200) return null;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  return match[1];
}

export function validateSubmission(body: unknown): Result {
  if (!body || typeof body !== "object") return { ok: false, erro: "Envio inválido." };
  const b = body as Record<string, unknown>;
  const consent = b.consentimento as Record<string, unknown> | undefined;
  const perms = b.permissoes as Record<string, unknown> | undefined;

  // Sem a autorização específica de transmissão, nada é aceito.
  if (!consent || consent.transmissao !== true || !isIsoDate(consent.aceitoEm)) {
    return { ok: false, erro: "A autorização de envio ao professor é obrigatória." };
  }
  if (!perms || !isPermission(perms.camera) || !isPermission(perms.localizacao)) {
    return { ok: false, erro: "Permissões inválidas." };
  }
  const simulado = b.simulado === true;
  const cameraConsent = consent.camera === true;
  const locationConsent = consent.localizacao === true;

  let photo: string | null = null;
  if (b.foto !== undefined) {
    if (simulado || !cameraConsent || perms.camera !== "concedida") {
      return { ok: false, erro: "Foto enviada sem a autorização correspondente." };
    }
    photo = parsePhoto(b.foto);
    if (!photo) return { ok: false, erro: "A foto precisa ser um JPEG de até 350 KB." };
  }

  let location: SharedLocation | null = null;
  if (b.localizacao !== undefined) {
    if (!locationConsent || (perms.localizacao !== "concedida" && perms.localizacao !== "simulada")) {
      return { ok: false, erro: "Localização enviada sem a autorização correspondente." };
    }
    location = parseLocation(b.localizacao);
    if (!location) return { ok: false, erro: "Localização inválida." };
  }

  if (simulado && (perms.camera === "concedida" || perms.localizacao === "concedida")) {
    return { ok: false, erro: "Envio simulado não pode conter permissões reais." };
  }

  const apelido =
    typeof b.apelido === "string" ? b.apelido.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40) || null : null;
  const token = randomToken();

  return {
    ok: true,
    photo,
    token,
    record: {
      id: randomUUID(),
      apelido,
      recebidoEm: new Date().toISOString(),
      capturadaEm: isIsoDate(b.capturadaEm) ? (b.capturadaEm as string) : null,
      simulado,
      consentimento: {
        camera: cameraConsent,
        localizacao: locationConsent,
        transmissao: true,
        aceitoEm: consent.aceitoEm as string,
      },
      permissoes: { camera: perms.camera, localizacao: perms.localizacao },
      temFoto: !!photo,
      localizacao: location,
      tokenExclusaoHash: hashToken(token),
    },
  };
}
