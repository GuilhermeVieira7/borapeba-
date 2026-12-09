import { clientBucket, json } from "@/lib/demonstracao/auth";
import { effectiveActivity, normalizeCode } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";

/**
 * Informa se há uma atividade em andamento.
 * Sem `codigo`, devolve a atividade ativa (para o participante entrar direto, sem digitar
 * código). Com `codigo`, só confirma quando ele confere (uso opcional). O código secreto
 * nunca é devolvido.
 */
export async function GET(request: Request) {
  const store = getStore();
  if ((await store.hit(clientBucket(request, "codigo"), 60)) > 60) {
    return json({ erro: "Muitas tentativas. Aguarde um minuto." }, { status: 429 });
  }
  const codigo = normalizeCode(new URL(request.url).searchParams.get("codigo"));
  const activity = await effectiveActivity(store);
  // Só recusa quando o professor iniciou uma atividade COM código e ele não confere.
  if (codigo && activity.codigo && activity.codigo !== codigo) {
    return json({ ativa: false, erro: "Código não encontrado." }, { status: 404 });
  }
  return json({ ativa: true, titulo: activity.titulo, expiraEm: activity.expiraEm });
}
