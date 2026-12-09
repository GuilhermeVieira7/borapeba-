"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useSession } from "@/providers/session-provider";

/**
 * Barra visível durante a atividade de conscientização.
 * Garante que a pessoa participante sempre saiba que está em um treinamento.
 */
export function TrainingBar() {
  const pathname = usePathname();
  const { training } = useSession();
  const hidden =
    !training.active ||
    pathname.startsWith("/perfil/selfie") ||
    pathname.startsWith("/treinamento");

  const done = (training.locationStep !== "pendente" ? 1 : 0) + (training.photoStep !== "pendente" ? 1 : 0);
  const next =
    training.locationStep === "pendente"
      ? { href: "/perto-de-voce", label: "Personalizar região" }
      : training.photoStep === "pendente"
        ? { href: "/perfil/selfie", label: "Foto de perfil" }
        : { href: "/treinamento/conscientizacao", label: "Concluir experiência" };

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.aside
          aria-label="Atividade de conscientização em andamento"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="fixed inset-x-3 bottom-[calc(var(--nav-height)+var(--safe-bottom)+0.75rem)] z-30 mx-auto max-w-lg lg:bottom-6"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-surface/95 p-2.5 pl-3.5 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <ShieldCheck className="size-5 shrink-0 text-accent" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold">
                Modo treinamento · {training.dataMode === "simulado" ? "dados simulados" : "dados reais com consentimento"}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5" aria-label={`${done} de 2 etapas concluídas`}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i < done ? "bg-accent" : "bg-surface-3"}`} />
                ))}
              </div>
            </div>
            <Link
              href={next.href}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 text-xs font-semibold text-white transition-transform active:scale-95"
            >
              {next.label}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
