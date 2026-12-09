"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/logo";

/**
 * Tela de abertura exibida quando o app é aberto instalado (modo standalone).
 * No navegador comum ela não aparece, para não atrasar o carregamento.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone || sessionStorageFlag()) return;
    const show = window.setTimeout(() => setVisible(true), 0);
    const hide = window.setTimeout(() => setVisible(false), 1300);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          aria-hidden
        >
          <motion.div
            className="flex flex-col items-center gap-4"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <LogoMark className="size-20 drop-shadow-[0_12px_40px_rgba(139,92,246,0.55)]" />
            <p className="text-2xl font-semibold tracking-[-0.03em]">
              bora<span className="text-accent">peba</span>
            </p>
            <p className="text-sm text-muted">Sua cidade. Suas experiências.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Mostra a abertura só uma vez por aba (marcador de UI, não contém dados pessoais). */
function sessionStorageFlag() {
  const w = window as Window & { __bpSplashShown?: boolean };
  if (w.__bpSplashShown) return true;
  w.__bpSplashShown = true;
  return false;
}
