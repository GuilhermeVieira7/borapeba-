"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SmartImage } from "@/components/events/smart-image";
import type { CategoryId } from "@/types";

/** Galeria em grade com visualização ampliada. */
export function Gallery({ images, title, category }: { images: string[]; title: string; category: CategoryId }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {images.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => setOpen(i)}
            className="relative aspect-square overflow-hidden rounded-xl bg-surface transition-opacity hover:opacity-90"
            aria-label={`Ampliar foto ${i + 1} de ${count}`}
          >
            <SmartImage src={src} alt="" fill sizes="(min-width:1024px) 200px, 33vw" category={category} />
          </button>
        ))}
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="p-3 sm:max-w-3xl sm:p-3">
          <DialogTitle className="sr-only">
            {title}: foto {(open ?? 0) + 1} de {count}
          </DialogTitle>
          {open !== null && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
              <SmartImage src={images[open]} alt="" fill sizes="(min-width: 768px) 760px, 100vw" category={category} />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur"
                  onClick={() => setOpen((open - 1 + count) % count)}
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <span className="rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">
                  {open + 1} / {count}
                </span>
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur"
                  onClick={() => setOpen((open + 1) % count)}
                  aria-label="Próxima foto"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
