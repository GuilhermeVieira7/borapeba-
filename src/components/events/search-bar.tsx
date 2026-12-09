import Form from "next/form";
import { Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

/** Barra de busca que leva ao Explorar. Funciona mesmo sem JavaScript. */
export function SearchBar({ defaultValue, className }: { defaultValue?: string; className?: string }) {
  return (
    <Form action="/explorar" role="search" className={cn("relative", className)}>
      <label htmlFor="busca" className="sr-only">
        Buscar eventos, lugares ou bairros
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-subtle" aria-hidden />
      <input
        id="busca"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Buscar shows, comida, bairro..."
        autoComplete="off"
        enterKeyHint="search"
        className="h-12 w-full rounded-2xl border border-border bg-surface pr-14 pl-12 text-[0.9375rem] text-foreground placeholder:text-subtle transition-[border-color,box-shadow] outline-none focus:border-primary/60 focus:shadow-[0_0_0_4px_rgba(139,92,246,0.15)]"
      />
      <span className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-xl bg-surface-3 text-muted" aria-hidden>
        <SlidersHorizontal className="size-4" />
      </span>
    </Form>
  );
}
