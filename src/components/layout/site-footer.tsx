import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 max-w-6xl border-t border-border px-5 pt-8 pb-nav text-sm text-muted lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p>Sua cidade. Suas experiências.</p>
          <p className="text-xs leading-relaxed text-subtle">
            Ambiente demonstrativo. Eventos, locais, organizadores e preços são fictícios e nenhum ingresso é vendido.
          </p>
        </div>
        <nav aria-label="Links institucionais" className="grid grid-cols-2 gap-x-10 gap-y-2">
          <Link className="hover:text-foreground" href="/explorar">Explorar</Link>
          <Link className="hover:text-foreground" href="/perto-de-voce">Perto de você</Link>
          <Link className="hover:text-foreground" href="/privacidade">Privacidade</Link>
          <Link className="hover:text-foreground" href="/treinamento">Conscientização</Link>
        </nav>
      </div>
    </footer>
  );
}
