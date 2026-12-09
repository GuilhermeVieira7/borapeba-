import { clientBucket, errors, json } from "@/lib/demonstracao/auth";
import { normalizeCode } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";

/** Confere se o código informado pelo participante corresponde a uma atividade em andamento. */
export async function GET(request: Request) {
  const store = getStore();
  if (!store) return errors.noStorage();
  if ((await store.hit(clientBucket(request, "codigo"), 60)) > 30) {
    return json({ erro: "Muitas tentativas. Aguarde um minuto." }, { status: 429 });
  }
  const codigo = normalizeCode(new URL(request.url).searchParams.get("codigo"));
  const activity = await store.getActivity();
  if (!codigo || !activity || activity.codigo !== codigo) {
    return json({ ativa: false, erro: "Código não encontrado ou atividade encerrada." }, { status: 404 });
  }
  return json({ ativa: true, titulo: activity.titulo, expiraEm: activity.expiraEm });
}
