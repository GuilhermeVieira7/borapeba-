import { isProfessor } from "@/lib/demonstracao/auth";
import { effectiveActivity } from "@/lib/demonstracao/server";
import { getStore } from "@/lib/demonstracao/storage";

/**
 * Entrega a foto de um participante somente para o professor autenticado.
 * Não há URL pública: sem o cookie de sessão a resposta é 401, e nada fica em cache.
 */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const noStore = { "Cache-Control": "private, no-store, max-age=0" };
  if (!isProfessor(request)) return new Response("Não autorizado", { status: 401, headers: noStore });
  const store = getStore();
  const { id } = await ctx.params;
  const activity = await effectiveActivity(store);
  const photo = await store.getPhoto(activity.id, id);
  if (!photo) return new Response("Não encontrada", { status: 404, headers: noStore });
  return new Response(Buffer.from(photo, "base64"), {
    headers: {
      ...noStore,
      "Content-Type": "image/jpeg",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
