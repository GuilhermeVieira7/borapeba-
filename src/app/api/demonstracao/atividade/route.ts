import { clientBucket, errors, json } from "@/lib/demonstracao/auth";
import { normalizeCode } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";

/**
 * Informa se há uma atividade em andamento.
 * Sem `codigo`, devolve a atividade ativa (para o participante entrar direto, sem digitar
 * código). Com `codigo`, só confirma quando ele confere (uso opcional). O código secreto
 * nunca é devolvido.
 */
export async function GET(request: Request) {
  const store = getStore();
  if (!store) return errors.noStorage();
  if ((await store.hit(clientBucket(request, "codigo"), 60)) > 60) {
    return json({ erro: "Muitas tentativas. Aguarde um minuto." }, { status: 429 });
  }
  const codigo = normalizeCode(new URL(request.url).searchParams.get("codigo"));
  const activity = await store.getActivity();
  if (!activity || (codigo && activity.codigo !== codigo)) {
    return json({ ativa: false, erro: "Nenhuma atividade em andamento." }, { status: 404 });
  }
  return json({ ativa: true, titulo: activity.titulo, expiraEm: activity.expiraEm });
}
