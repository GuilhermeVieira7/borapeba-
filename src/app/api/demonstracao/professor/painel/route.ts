import { errors, isProfessor, json } from "@/lib/demonstracao/auth";
import { effectiveActivity, toView } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";
import type { PanelData } from "@/lib/demonstracao/types";

/** Dados do painel (sem as fotos, que vêm por rota própria). Consultado a cada poucos segundos. */
export async function GET(request: Request) {
  if (!isProfessor(request)) return errors.unauthorized();
  const store = getStore();
  const geradoEm = new Date().toISOString();
  const atividade = await effectiveActivity(store);
  const envios = await store.listSubmissions(atividade.id);
  envios.sort((a, b) => b.recebidoEm.localeCompare(a.recebidoEm));
  return json({ atividade, envios: envios.map(toView), armazenamento: store.info, geradoEm } satisfies PanelData);
}
