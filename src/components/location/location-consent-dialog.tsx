"use client";

import { Check, EyeOff, LocateFixed, Trash2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/**
 * Explicação prévia, específica e honesta antes de qualquer pedido de localização.
 * O navegador só é acionado se a pessoa confirmar aqui.
 */
export function LocationConsentDialog({
  open,
  onOpenChange,
  simulated,
  onAccept,
  onDecline,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  simulated: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-primary/15 text-accent">
          <LocateFixed className="size-6" aria-hidden />
        </div>
        {simulated && (
          <Badge variant="primary" className="mb-3">
            Modo simulado: nenhuma permissão real será pedida
          </Badge>
        )}
        <DialogTitle>Usar sua localização para mostrar o que está perto?</DialogTitle>
        <DialogDescription>
          Com a sua posição, calculamos a distância até cada evento e ordenamos a agenda pelo que está mais perto. Você
          pode usar o Bora Peba normalmente sem isso, escolhendo a cidade.
        </DialogDescription>

        <ul className="mt-5 space-y-3 text-sm">
          <Point icon={Check} tone="ok">
            Lemos sua posição <strong>uma única vez</strong>: latitude, longitude e a precisão estimada.
          </Point>
          <Point icon={EyeOff} tone="ok">
            Nada é enviado a servidores nem a terceiros. O cálculo acontece no seu aparelho.
          </Point>
          <Point icon={Trash2} tone="ok">
            A posição fica só na memória desta aba e é apagada quando você encerra a sessão ou fecha o app.
          </Point>
          <Point icon={X} tone="muted">
            Não acompanhamos seus deslocamentos e não guardamos histórico.
          </Point>
        </ul>

        {!simulated && (
          <p className="mt-5 rounded-xl bg-surface-2 p-3 text-xs leading-relaxed text-muted">
            Ao continuar, o navegador vai mostrar o pedido oficial de permissão. Você pode recusar lá também, e revogar
            depois nas configurações do site.
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onDecline}>
            Agora não
          </Button>
          <Button onClick={onAccept}>{simulated ? "Continuar com posição simulada" : "Permitir e continuar"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Point({ icon: Icon, children, tone }: { icon: typeof Check; children: React.ReactNode; tone: "ok" | "muted" }) {
  return (
    <li className="flex gap-3">
      <Icon className={tone === "ok" ? "mt-0.5 size-4 shrink-0 text-green-400" : "mt-0.5 size-4 shrink-0 text-muted"} aria-hidden />
      <span className="leading-relaxed text-foreground/90">{children}</span>
    </li>
  );
}
