"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center" role="alert">
      <div className="grid size-16 place-items-center rounded-2xl bg-danger/12 text-red-300">
        <TriangleAlert className="size-7" aria-hidden />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Algo saiu do roteiro</h1>
      <p className="mt-2 max-w-sm text-muted">Tivemos um problema ao carregar esta tela. Seus dados da sessão continuam só no seu aparelho.</p>
      <Button className="mt-6" onClick={reset}>
        <RotateCcw /> Tentar de novo
      </Button>
    </div>
  );
}
