import { errors, hashToken, isSameOrigin, json, safeEqual } from "@/lib/demonstracao/auth";
import { effectiveActivity } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";

/** Permite que a própria pessoa apague o envio, com o token recebido no momento do envio. */
export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  const store = getStore();
  const { id } = await ctx.params;
  const token = request.headers.get("x-token-exclusao") ?? "";
  const activity = await effectiveActivity(store);
  const record = await store.getSubmission(activity.id, id);
  if (!record) return json({ apagado: true }); // Já expirou ou foi apagado.
  if (!token || !safeEqual(hashToken(token), record.tokenExclusaoHash)) {
    return json({ erro: "Token de exclusão inválido." }, { status: 403 });
  }
  await store.deleteSubmission(activity.id, id);
  return json({ apagado: true });
}
