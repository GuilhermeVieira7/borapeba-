"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, MapPin, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Convite de entrada para a demonstração supervisionada.
 *
 * Aparece uma vez ao abrir o app e explica, de forma honesta, que câmera e localização
 * podem ser usadas numa atividade supervisionada — levando ao fluxo com consentimento
 * (`/demonstracao`). **Não pede nenhuma permissão automaticamente nem captura nada aqui.**
 * É só um convite claro; a pessoa decide participar ou dispensar.
 */

// Marca de dispensa apenas na memória da aba (sem storage): some ao recarregar.
let dismissedThisLoad = false;

export function EntryInvite() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Não aparece dentro das próprias atividades nem na tela de captura.
  const suppressed =
    pathname.startsWith("/demonstracao") ||
    pathname.startsWith("/treinamento") ||
    pathname.startsWith("/perfil/selfie");

  useEffect(() => {
    if (dismissedThisLoad || suppressed) return;
    const timer = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(timer);
  }, [suppressed]);

  const close = () => {
    dismissedThisLoad = true;
    setOpen(false);
  };

  if (suppressed) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50"
            onClick={close}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="convite-titulo"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-lg rounded-t-[2rem] border border-border bg-surface p-6 pb-[calc(1.5rem+var(--safe-bottom))] shadow-2xl sm:bottom-4 sm:rounded-[2rem]"
          >
            <button
              type="button"
              onClick={close}
              className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-muted hover:bg-surface-2"
              aria-label="Fechar"
            >
              <X className="size-5" aria-hidden />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-accent">
              <ShieldCheck className="size-3.5" aria-hidden /> Atividade supervisionada
            </span>
            <h2 id="convite-titulo" className="mt-3 text-xl font-semibold">
              Personalizar com localização e foto?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Esta é uma demonstração de segurança da informação. Se você participar, o app pode usar sua localização e uma
              foto para mostrar, na prática, o que um serviço consegue coletar. Você autoriza cada passo e revisa tudo antes
              de enviar — nada é capturado sem você ver.
            </p>

            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center gap-2 text-foreground/90">
                <MapPin className="size-4 text-accent" aria-hidden /> Localização só com a sua autorização.
              </li>
              <li className="flex items-center gap-2 text-foreground/90">
                <Camera className="size-4 text-accent" aria-hidden /> Foto só se você ativar a câmera.
              </li>
            </ul>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" block asChild onClick={close}>
                <Link href="/demonstracao?go=1">Participar da demonstração</Link>
              </Button>
              <Button size="lg" variant="ghost" block onClick={close}>
                Agora não
              </Button>
            </div>
            <p className="mt-3 text-center text-xs text-subtle">
              Você pode continuar navegando normalmente sem conceder nada.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
