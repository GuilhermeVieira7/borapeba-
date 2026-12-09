import { errors, isProfessor, isSameOrigin, json } from "@/lib/demonstracao/auth";
import { newActivity } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";
import { ACTIVITY_DURATIONS } from "@/lib/demonstracao/types";

/** Inicia uma atividade. Se houver outra em andamento, ela e todos os dados dela são apagados antes. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  if (!isProfessor(request)) return errors.unauthorized();
  const store = getStore();
  if (!store) return errors.noStorage();

  let body: { minutos?: unknown; titulo?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    /* usa os padrões */
  }
  const minutes = ACTIVITY_DURATIONS.includes(body.minutos as (typeof ACTIVITY_DURATIONS)[number])
    ? (body.minutos as number)
    : 60;
  const title =
    typeof body.titulo === "string" && body.titulo.trim()
      ? body.titulo.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80)
      : "Demonstração de segurança da informação";

  await store.deleteAll();
  const atividade = newActivity(minutes, title);
  await store.setActivity(atividade);
  return json({ atividade }, { status: 201 });
}

/** Encerra a atividade agora e apaga imediatamente todas as fotos, localizações e registros. */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  if (!isProfessor(request)) return errors.unauthorized();
  const store = getStore();
  if (!store) return errors.noStorage();
  await store.deleteAll();
  return json({ apagado: true });
}
