import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Heart, Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Notificações" };

const ITEMS = [
  {
    icon: Sparkles,
    title: "Agenda do fim de semana no ar",
    body: "Festival Sabores do Pará e Noite do Tecnobrega estão entre os destaques.",
    href: "/proximos",
    time: "Agora",
    unread: true,
  },
  {
    icon: CalendarDays,
    title: "Novos eventos gratuitos",
    body: "Sarau na Praça e Mostra de Cinema Amazônico entraram na agenda.",
    href: "/explorar?categoria=gratuitos",
    time: "Há 2 h",
    unread: true,
  },
  {
    icon: Heart,
    title: "Monte seu roteiro",
    body: "Salve eventos nos favoritos para encontrar tudo em um lugar só.",
    href: "/favoritos",
    time: "Ontem",
    unread: true,
  },
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6 px-5 pt-5 lg:px-0 lg:pt-8">
      <header className="space-y-1">
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-4xl">Notificações</h1>
        <p className="text-muted">Avisos dentro do app. Nada é enviado para fora dele.</p>
      </header>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
        {ITEMS.map((item) => (
          <li key={item.title}>
            <Link href={item.href} className="flex gap-4 p-4 transition-colors hover:bg-surface-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-accent">
                <item.icon className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  {item.title}
                  {item.unread && <span className="size-2 rounded-full bg-primary" aria-label="Não lida" />}
                </p>
                <p className="mt-0.5 text-sm text-muted">{item.body}</p>
              </div>
              <span className="shrink-0 text-xs text-subtle">{item.time}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
