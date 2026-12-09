"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { useSession } from "@/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Encerra a sessão: apaga foto, localização, favoritos, registros e preferências. */
export function EndSessionButton({ redirectTo = "/", label = "Encerrar sessão e apagar dados" }: { redirectTo?: string; label?: string }) {
  const router = useRouter();
  const { endSession } = useSession();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" block onClick={() => setOpen(true)}>
        <LogOut /> {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Apagar tudo desta sessão?</DialogTitle>
          <DialogDescription>
            Foto, localização, favoritos, interesses e o registro de permissões serão removidos da memória agora. Essa ação
            não pode ser desfeita.
          </DialogDescription>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                endSession();
                setOpen(false);
                router.push(redirectTo);
              }}
            >
              Apagar e encerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
