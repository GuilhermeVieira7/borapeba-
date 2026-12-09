import { errors, isProfessor, isSameOrigin, json } from "@/lib/demonstracao/auth";
import { effectiveActivity } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";

/** Apaga imediatamente um envio (registro e foto). */
export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return errors.forbiddenOrigin();
  if (!isProfessor(request)) return errors.unauthorized();
  const store = getStore();
  const { id } = await ctx.params;
  const activity = await effectiveActivity(store);
  await store.deleteSubmission(activity.id, id);
  return json({ apagado: true });
}
