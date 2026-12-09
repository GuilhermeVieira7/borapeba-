import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Database, EyeOff, Lock, MapPin, ServerOff, ShieldCheck, Trash2 } from "lucide-react";
import { RevokeGuide } from "@/components/training/revoke-guide";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Como o Bora Peba trata localização, câmera e demais informações.",
};

const PRINCIPLES = [
  { icon: MapPin, title: "Localização opcional", text: "Pedida só quando você toca em “Utilizar minha localização”, depois de uma explicação. Leitura única, sem rastreamento." },
  { icon: Camera, title: "Câmera opcional", text: "Usada apenas na tela de foto de perfil. Desliga assim que a foto é tirada, quando você cancela ou sai da tela." },
  { icon: ServerOff, title: "Nada é transmitido", text: "Fotos e coordenadas não são enviadas a servidores. A política de segurança do site bloqueia conexões externas." },
  { icon: Database, title: "Nada é gravado", text: "Sem cookies, localStorage, banco de dados ou backup. Os dados vivem apenas na memória da aba." },
  { icon: EyeOff, title: "Sem biometria e sem rastreadores", text: "Nenhum reconhecimento facial, nenhuma análise de rosto, nenhum script de publicidade ou analytics." },
  { icon: Trash2, title: "Apagado ao encerrar", text: "Encerrar a sessão no perfil, fechar a aba ou recarregar a página apaga tudo." },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-5 pt-6 lg:px-0 lg:pt-12">
      <header className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-xs font-medium text-green-400">
          <Lock className="size-3.5" aria-hidden /> Privacidade
        </span>
        <h1 className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          Você usa o Bora Peba inteiro sem conceder nenhuma permissão
        </h1>
        <p className="text-base leading-relaxed text-muted sm:text-lg">
          Escolher a cidade manualmente e navegar pela agenda nunca exige câmera nem localização. Quando você decide
          compartilhar algo, explicamos antes o motivo e o que acontece com a informação.
        </p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <li key={p.title} className="rounded-2xl border border-border bg-surface p-5">
            <p.icon className="size-5 text-accent" aria-hidden />
            <h2 className="mt-3 font-semibold">{p.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
          </li>
        ))}
      </ul>

      <section className="space-y-2 rounded-2xl border border-border bg-surface p-5 text-sm text-muted">
        <h2 className="flex items-center gap-2 font-semibold text-foreground">
          <ShieldCheck className="size-5 text-accent" aria-hidden /> Ambiente demonstrativo
        </h2>
        <p>
          Os eventos, locais, organizadores e preços exibidos são fictícios e servem para demonstrar a experiência do
          produto. Nenhum ingresso é vendido. Este ambiente também é usado em{" "}
          <Link href="/treinamento" className="text-accent hover:underline">
            atividades de conscientização
          </Link>{" "}
          com participantes informados.
        </p>
      </section>

      <section id="revogar" aria-labelledby="revogar-titulo" className="scroll-mt-24 space-y-4">
        <h2 id="revogar-titulo" className="text-2xl font-semibold tracking-tight">
          Revisar e revogar permissões no navegador
        </h2>
        <RevokeGuide />
      </section>
    </div>
  );
}
