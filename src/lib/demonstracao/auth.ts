import "server-only";

import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Autenticação do painel do professor.
 *
 * - Credenciais só em variáveis de ambiente (`PROFESSOR_USUARIO`, `PROFESSOR_SENHA`).
 * - Sessão em cookie `HttpOnly`, `Secure`, `SameSite=Strict`, assinado com HMAC-SHA256
 *   (`PROFESSOR_SESSAO_SEGREDO`) e com validade curta.
 * - Requisições que alteram dados exigem cabeçalho `Origin` do próprio site.
 */

export const SESSION_COOKIE = "bp_professor";
export const SESSION_HOURS = 8;

export interface AuthConfig {
  user: string;
  password: string;
  secret: string;
}

/** Devolve a configuração ou `null` se estiver ausente ou fraca (o painel fica bloqueado). */
export function getAuthConfig(): AuthConfig | null {
  const user = process.env.PROFESSOR_USUARIO?.trim() || "professor";
  const password = process.env.PROFESSOR_SENHA ?? "";
  const secret = process.env.PROFESSOR_SESSAO_SEGREDO ?? "";
  if (password.length < 12 || secret.length < 32) return null;
  return { user, password, secret };
}

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Comparação em tempo constante, inclusive para tamanhos diferentes. */
export function safeEqual(a: string, b: string) {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function hashToken(token: string) {
  return sha256(token).toString("hex");
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(config: AuthConfig) {
  const payload = Buffer.from(
    JSON.stringify({ sub: config.user, exp: Date.now() + SESSION_HOURS * 3_600_000, n: randomToken(8) }),
  ).toString("base64url");
  return `${payload}.${sign(payload, config.secret)}`;
}

export function verifySessionToken(token: string | undefined, config: AuthConfig) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload, config.secret))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub?: string; exp?: number };
    return data.sub === config.user && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export function isProfessor(request: Request) {
  const config = getAuthConfig();
  return !!config && verifySessionToken(readCookie(request, SESSION_COOKIE), config);
}

export function sessionCookie(value: string, maxAgeSeconds: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

/** Bloqueia requisições de outros sites (CSRF) em métodos que alteram dados. */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Identificador anônimo do cliente para limitar tentativas (o IP não é guardado em claro). */
export function clientBucket(request: Request, scope: string) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  return `${scope}:${sha256(`${scope}:${ip}`).toString("hex").slice(0, 24)}`;
}

/** Respostas JSON sem cache. */
export function json(data: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", "private, no-store, max-age=0");
  return Response.json(data, { ...init, headers });
}

export const errors = {
  unauthorized: () => json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 }),
  forbiddenOrigin: () => json({ erro: "Origem da requisição não permitida." }, { status: 403 }),
  noStorage: () =>
    json({ erro: "O armazenamento da demonstração não está configurado no servidor." }, { status: 503 }),
};
