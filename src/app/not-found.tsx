import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-primary/12 text-accent">
        <Compass className="size-7" aria-hidden />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Esse rolê não existe</h1>
      <p className="mt-2 max-w-sm text-muted">A página que você procurou saiu da agenda ou nunca esteve nela.</p>
      <Link href="/explorar" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white">
        Explorar eventos
      </Link>
    </div>
  );
}
