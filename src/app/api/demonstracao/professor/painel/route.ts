import { errors, isProfessor, json } from "@/lib/demonstracao/auth";
import { toView } from "@/lib/demonstracao/server";
import { getStore, UNAVAILABLE_STORAGE } from "@/lib/demonstracao/storage";
import type { PanelData } from "@/lib/demonstracao/types";

/** Dados do painel (sem as fotos, que vêm por rota própria). Consultado a cada poucos segundos. */
export async function GET(request: Request) {
  if (!isProfessor(request)) return errors.unauthorized();
  const store = getStore();
  const geradoEm = new Date().toISOString();
  if (!store) {
    return json({ atividade: null, envios: [], armazenamento: UNAVAILABLE_STORAGE, geradoEm } satisfies PanelData);
  }
  const atividade = await store.getActivity();
  const envios = atividade ? await store.listSubmissions(atividade.id) : [];
  envios.sort((a, b) => b.recebidoEm.localeCompare(a.recebidoEm));
  return json({ atividade, envios: envios.map(toView), armazenamento: store.info, geradoEm } satisfies PanelData);
}
