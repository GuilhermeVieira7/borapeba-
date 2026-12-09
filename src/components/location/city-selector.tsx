"use client";

import { Check, ChevronDown, MapPin } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useSession } from "@/providers/session-provider";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const CITIES = [
  { name: "Parauapebas, PA", available: true },
  { name: "Canaã dos Carajás, PA", available: false },
  { name: "Marabá, PA", available: false },
  { name: "Curionópolis, PA", available: false },
  { name: "Eldorado do Carajás, PA", available: false },
];

/** Seleção manual de cidade: alternativa completa à localização do aparelho. */
export function CitySelectorDialog({
  open,
  onOpenChange,
  onSelected,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelected?: (city: string) => void;
}) {
  const { city, setCity } = useSession();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Escolha sua cidade</DialogTitle>
        <DialogDescription>Sem localização, sem permissão. Mostramos a agenda da cidade que você escolher.</DialogDescription>
        <ul className="mt-5 space-y-1.5">
          {CITIES.map((c) => {
            const active = c.name === city;
            return (
              <li key={c.name}>
                <button
                  type="button"
                  disabled={!c.available}
                  onClick={() => {
                    setCity(c.name);
                    onSelected?.(c.name);
                    onOpenChange(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors",
                    active ? "border-primary bg-primary/10" : "border-border hover:bg-surface-2",
                    !c.available && "cursor-not-allowed opacity-55",
                  )}
                >
                  <MapPin className={cn("size-5", active ? "text-accent" : "text-muted")} aria-hidden />
                  <span className="flex-1 font-medium">{c.name}</span>
                  {active ? (
                    <Check className="size-5 text-accent" aria-label="Selecionada" />
                  ) : (
                    !c.available && <span className="text-xs text-subtle">Em breve</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export function CitySelectorButton({ className, children }: { className?: string; children?: ReactNode }) {
  const { city } = useSession();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "group inline-flex min-w-0 items-center gap-1 rounded-full text-left transition-colors hover:text-white",
          className,
        )}
        aria-label={`Cidade atual: ${city}. Alterar cidade`}
      >
        {children ?? (
          <>
            <MapPin className="size-4 shrink-0 text-accent" aria-hidden />
            <span className="truncate text-sm font-medium">{city}</span>
            <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-hover:translate-y-0.5" aria-hidden />
          </>
        )}
      </button>
      <CitySelectorDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
