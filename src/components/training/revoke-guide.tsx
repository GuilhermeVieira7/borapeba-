"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const GUIDES = [
  {
    id: "chrome-android",
    label: "Chrome · Android",
    steps: [
      "Abra o site e toque no ícone à esquerda do endereço (cadeado ou ajustes).",
      "Toque em Permissões.",
      "Desative Localização e Câmera, ou toque em Redefinir permissões.",
      "Para revisar todos os sites: menu ⋮ > Configurações > Configurações do site.",
    ],
  },
  {
    id: "safari-ios",
    label: "Safari · iPhone",
    steps: [
      "No site, toque em aA (ou no ícone de página) ao lado do endereço.",
      "Toque em Ajustes do Site e altere Câmera e Localização para Negar ou Perguntar.",
      "Para todos os sites: Ajustes do iPhone > Apps > Safari > Câmera / Localização.",
      "Confira também Ajustes > Privacidade e Segurança > Serviços de Localização > Sites do Safari.",
    ],
  },
  {
    id: "chrome-desktop",
    label: "Chrome · Computador",
    steps: [
      "Clique no ícone à esquerda do endereço do site.",
      "Em Configurações do site, mude Localização e Câmera para Bloquear ou Perguntar.",
      "Para revisar tudo: chrome://settings/content",
    ],
  },
  {
    id: "safari-mac",
    label: "Safari · Mac",
    steps: [
      "Menu Safari > Ajustes > Sites.",
      "Na lista à esquerda, escolha Câmera e depois Localização.",
      "Altere o site para Negar ou Perguntar.",
    ],
  },
  {
    id: "samsung",
    label: "Samsung Internet",
    steps: [
      "Menu ☰ > Configurações > Sites e downloads > Permissões do site.",
      "Escolha Localização ou Câmera e remova o site da lista de permitidos.",
    ],
  },
  {
    id: "firefox",
    label: "Firefox",
    steps: [
      "Clique no cadeado ao lado do endereço.",
      "Remova as permissões listadas (clique no X ao lado de cada uma).",
      "Para revisar tudo: Configurações > Privacidade e Segurança > Permissões.",
    ],
  },
];

/** Passo a passo para revisar e revogar permissões nos principais navegadores. */
export function RevokeGuide() {
  const [active, setActive] = useState(GUIDES[0].id);
  const guide = GUIDES.find((g) => g.id === active) ?? GUIDES[0];
  return (
    <div className="rounded-3xl border border-border bg-surface p-4 sm:p-6">
      <div role="tablist" aria-label="Navegador" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {GUIDES.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            id={`tab-${g.id}`}
            aria-selected={g.id === active}
            aria-controls={`painel-${g.id}`}
            onClick={() => setActive(g.id)}
            className={cn(
              "h-9 shrink-0 rounded-full px-3.5 text-sm font-medium transition-colors",
              g.id === active ? "bg-foreground text-background" : "bg-surface-3 text-muted hover:text-foreground",
            )}
          >
            {g.label}
          </button>
        ))}
      </div>
      <ol id={`painel-${guide.id}`} role="tabpanel" aria-labelledby={`tab-${guide.id}`} className="mt-5 space-y-3">
        {guide.steps.map((s, i) => (
          <li key={s} className="flex gap-3 text-sm leading-relaxed">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-accent">
              {i + 1}
            </span>
            <span className="text-foreground/90">{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-xs text-subtle">
        Os nomes dos menus podem variar um pouco conforme a versão do navegador e do sistema.
      </p>
    </div>
  );
}
