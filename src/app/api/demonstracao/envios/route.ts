import { clientBucket, errors, isSameOrigin, json } from "@/lib/demonstracao/auth";
import { effectiveActivity, normalizeCode, validateSubmission } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";
import { MAX_SUBMISSIONS_PER_ACTIVITY } from "@/lib/demonstracao/types";

const MAX_BODY = 600_000;

/**
 * Recebe o envio do participante. Só é chamado depois que a pessoa revisa a foto e a
 * localização e toca em "Enviar ao professor"; o corpo precisa trazer a autorização de
 * transmissão, e cada dado precisa da autorização correspondente.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  const store = getStore();

  if ((await store.hit(clientBucket(request, "envio"), 600)) > 15) {
    return json({ erro: "Muitos envios deste aparelho. Aguarde alguns minutos." }, { status: 429 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ erro: "Envio grande demais." }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ erro: "Envio inválido." }, { status: 400 });
  }

  const activity = await effectiveActivity(store);
  const codigo = normalizeCode((body as { codigo?: unknown })?.codigo);
  // O código é opcional: o envio vai para a atividade em andamento. Quando o professor
  // iniciou uma atividade COM código, o código informado precisa conferir.
  if (codigo && activity.codigo && activity.codigo !== codigo) {
    return json({ erro: "Código não confere. Nada foi guardado." }, { status: 404 });
  }
  if ((await store.countSubmissions(activity.id)) >= MAX_SUBMISSIONS_PER_ACTIVITY) {
    return json({ erro: "A atividade atingiu o limite de participantes." }, { status: 409 });
  }

  const result = validateSubmission(body);
  if (!result.ok) return json({ erro: result.erro }, { status: 422 });

  await store.addSubmission(activity, result.record, result.photo);
  return json(
    { id: result.record.id, tokenExclusao: result.token, expiraEm: activity.expiraEm },
    { status: 201 },
  );
}
