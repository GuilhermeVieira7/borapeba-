import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "Sem conexão", robots: { index: false } };

export default function OfflinePage() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-primary/12 text-accent">
        <WifiOff className="size-7" aria-hidden />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Você está sem conexão</h1>
      <p className="mt-2 max-w-sm text-muted">
        As páginas que você já abriu continuam disponíveis. Assim que o sinal voltar, a agenda atualiza sozinha.
      </p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white">
        Ir para o início
      </Link>
    </div>
  );
}
