"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, EyeOff, FlaskConical, Info, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import { useState } from "react";
import { useSession } from "@/providers/session-provider";
import { cn } from "@/lib/utils";
import type { TrainingDataMode } from "@/types";
import { Button } from "@/components/ui/button";

const GUARANTEES = [
  { icon: Check, text: "Câmera e localização reais só com o seu consentimento, em cada etapa." },
  { icon: EyeOff, text: "Nada é enviado: fotos e coordenadas ficam na memória do seu aparelho." },
  { icon: Trash2, text: "Tudo é apagado ao encerrar a sessão ou fechar a aba." },
  { icon: FlaskConical, text: "Você pode fazer a atividade inteira com dados simulados, sem conceder nenhuma permissão." },
];

/** Entrada da atividade educacional: explicação, confirmação de participação e escolha do modo. */
export function TrainingIntro() {
  const router = useRouter();
  const { training, startTraining } = useSession();
  const [aware, setAware] = useState(false);
  const [mode, setMode] = useState<TrainingDataMode>("simulado");

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 pt-6 lg:px-0 lg:pt-12">
      <header className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-accent">
          <ShieldCheck className="size-3.5" aria-hidden /> Treinamento em segurança da informação
        </span>
        <h1 className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          Atividade de conscientização
        </h1>
        <p className="text-base leading-relaxed text-muted sm:text-lg">
          Você vai usar o Bora Peba como um app comum: escolher sua região e colocar uma foto no perfil. No fim, uma tela
          mostra quais informações você disponibilizou no caminho e o que alguém mal-intencionado poderia fazer com elas.
        </p>
      </header>

      {training.active && (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/[0.07] p-4 sm:flex-row sm:items-center">
          <Info className="size-5 shrink-0 text-accent" aria-hidden />
          <p className="flex-1 text-sm">Há uma atividade em andamento nesta sessão.</p>
          <Button size="sm" asChild>
            <Link href="/treinamento/conscientizacao">Ver painel final</Link>
          </Button>
        </div>
      )}

      <section aria-labelledby="garantias" className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <h2 id="garantias" className="font-semibold">
          O que está garantido
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {GUARANTEES.map((g) => (
            <li key={g.text} className="flex gap-3 text-sm leading-relaxed">
              <g.icon className="mt-0.5 size-4 shrink-0 text-green-400" aria-hidden />
              <span className="text-foreground/90">{g.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="modo" className="space-y-3">
        <h2 id="modo" className="font-semibold">
          Como você quer participar?
        </h2>
        <div role="radiogroup" aria-labelledby="modo" className="grid gap-3 sm:grid-cols-2">
          <ModeCard
            active={mode === "simulado"}
            onSelect={() => setMode("simulado")}
            title="Com dados simulados"
            badge="Recomendado"
            description="Nenhuma permissão é pedida. Usamos uma posição e uma imagem de demonstração."
          />
          <ModeCard
            active={mode === "real"}
            onSelect={() => setMode("real")}
            title="Com dados reais, se eu permitir"
            description="O app pede câmera e localização de verdade, sempre com explicação antes. Você pode recusar a qualquer momento."
          />
        </div>
      </section>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-surface p-4">
        <input
          type="checkbox"
          checked={aware}
          onChange={(e) => setAware(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
        />
        <span className="text-sm leading-relaxed">
          Fui informado(a) sobre esta atividade pela pessoa responsável pelo treinamento e participo de forma voluntária.
        </span>
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          size="lg"
          disabled={!aware}
          onClick={() => {
            startTraining(mode);
            router.push("/");
          }}
        >
          <UserCheck /> Começar atividade <ArrowRight />
        </Button>
        <p className="text-xs text-subtle">Começar apaga qualquer foto ou localização já usada nesta sessão.</p>
      </div>

      <section className="space-y-2 rounded-2xl border border-dashed border-border-strong p-5 text-sm text-muted">
        <h2 className="font-semibold text-foreground">Para quem conduz a atividade</h2>
        <p>
          Apresente o objetivo antes, colete a autorização das pessoas participantes e combine se o grupo vai usar dados
          reais ou simulados. O passo a passo completo está na documentação do projeto (docs/fluxo-educacional.md).
        </p>
      </section>
    </div>
  );
}

function ModeCard({
  active,
  onSelect,
  title,
  description,
  badge,
}: {
  active: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "relative rounded-2xl border p-4 text-left transition-colors",
        active ? "border-primary bg-primary/[0.08]" : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <span className="flex items-center gap-2">
        <span
          className={cn("grid size-5 place-items-center rounded-full border-2", active ? "border-primary" : "border-border-strong")}
          aria-hidden
        >
          {active && <motion.span layoutId="mode-dot" className="size-2.5 rounded-full bg-primary" />}
        </span>
        <span className="font-medium">{title}</span>
        {badge && <span className="ml-auto rounded-full bg-success/15 px-2 py-0.5 text-[0.6875rem] font-medium text-green-400">{badge}</span>}
      </span>
      <span className="mt-2 block text-sm leading-relaxed text-muted">{description}</span>
    </button>
  );
}
