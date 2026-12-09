"use client";

import { AnimatePresence, motion } from "framer-motion";
import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";

/** Aviso discreto de falta de conexão. O conteúdo demonstrativo continua disponível. */
export function OfflineBanner() {
  const online = useOnlineStatus();
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          role="status"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden bg-amber-500/12 text-amber-200"
        >
          <p className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-5 py-2 text-xs font-medium">
            <WifiOff className="size-4" aria-hidden />
            Você está sem conexão. Mostrando a agenda salva no aparelho.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
