import {
  clientBucket,
  createSessionToken,
  errors,
  getAuthConfig,
  isProfessor,
  isSameOrigin,
  json,
  safeEqual,
  SESSION_HOURS,
  sessionCookie,
} from "@/lib/demonstracao/auth";
import { getStore } from "@/lib/demonstracao/storage";

/** Estado da sessão do professor. */
export async function GET(request: Request) {
  return json({ configurado: !!getAuthConfig(), autenticado: isProfessor(request) });
}

/** Login. Limite de 5 tentativas a cada 15 minutos por origem. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  const config = getAuthConfig();
  if (!config) {
    return json({ erro: "O acesso do professor não está configurado no servidor." }, { status: 503 });
  }
  const store = getStore();
  if (store && (await store.hit(clientBucket(request, "login"), 900)) > 5) {
    return json({ erro: "Muitas tentativas. Aguarde 15 minutos." }, { status: 429 });
  }
  let body: { usuario?: unknown; senha?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ erro: "Requisição inválida." }, { status: 400 });
  }
  const user = typeof body.usuario === "string" ? body.usuario.trim() : "";
  const password = typeof body.senha === "string" ? body.senha : "";
  const userOk = safeEqual(user, config.user);
  const passOk = safeEqual(password, config.password);
  if (!userOk || !passOk) return json({ erro: "Usuário ou senha incorretos." }, { status: 401 });

  return json(
    { autenticado: true },
    { headers: { "Set-Cookie": sessionCookie(createSessionToken(config), SESSION_HOURS * 3600) } },
  );
}

/** Logout. */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  return json({ autenticado: false }, { headers: { "Set-Cookie": sessionCookie("", 0) } });
}
