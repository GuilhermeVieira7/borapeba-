"use client";

/* eslint-disable @next/next/no-img-element -- a foto é local (data URL) e não pode passar pelo otimizador */
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  Globe,
  ImageOff,
  Languages,
  MapPin,
  MapPinOff,
  MessageSquareWarning,
  Monitor,
  RotateCcw,
  ScanEye,
  ShieldAlert,
  Smartphone,
  UserRoundSearch,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useHydrated } from "@/hooks/use-today";
import { readDeviceSnapshot } from "@/lib/device";
import { formatClock } from "@/lib/format";
import { describeAccuracy, formatCoordinate } from "@/lib/geo";
import { useSession } from "@/providers/session-provider";
import { cn } from "@/lib/utils";
import type { PermissionEvent, PermissionOutcome } from "@/types";
import { Button } from "@/components/ui/button";
import { OriginBadge } from "@/components/ui/badge";
import { StylizedMap } from "@/components/map/stylized-map";
import { EndSessionButton } from "@/components/profile/end-session-dialog";
import { RevokeGuide } from "./revoke-guide";

const OUTCOME_LABEL: Record<PermissionOutcome, string> = {
  concedida: "Concedida",
  "recusada-no-app": "Recusada no app",
  "recusada-no-navegador": "Bloqueada no navegador",
  simulada: "Simulada",
  indisponivel: "Indisponível",
};

const RISKS = [
  {
    icon: MapPin,
    title: "Exposição da localização pessoal",
    text: "Com precisão de poucos metros, dá para descobrir onde você mora, trabalha ou estuda e quando costuma estar lá.",
  },
  {
    icon: ImageOff,
    title: "Utilização indevida de imagens",
    text: "Uma foto nítida do rosto pode ser usada para criar perfis falsos, montagens ou tentar enganar cadastros.",
  },
  {
    icon: MessageSquareWarning,
    title: "Engenharia social",
    text: "Quem sabe seu bairro, seu aparelho e seus interesses consegue montar uma abordagem convincente para um golpe.",
  },
  {
    icon: UserRoundSearch,
    title: "Perfilamento de usuários",
    text: "Pequenos dados somados (horário, tela, idioma, interesses) formam um retrato detalhado de quem você é.",
  },
  {
    icon: ScanEye,
    title: "Violação de privacidade",
    text: "Dados entregues hoje podem ser guardados, vendidos ou vazados amanhã, sem que você fique sabendo.",
  },
];

/** Tela especial de conscientização exibida ao fim da experiência. */
export function AwarenessView() {
  const session = useSession();
  const hydrated = useHydrated();
  const device = useMemo(() => (hydrated ? readDeviceSnapshot() : null), [hydrated]);
  const [intro, setIntro] = useState(true);
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const { location, photo, permissionLog, training, sessionStartedAt } = session;

  useEffect(() => {
    const opened = Date.now();
    const mark = window.setTimeout(() => setOpenedAt(opened), 0);
    const id = window.setTimeout(() => setIntro(false), 2600);
    return () => {
      window.clearTimeout(mark);
      window.clearTimeout(id);
    };
  }, []);

  const granted = permissionLog.filter((p) => p.outcome === "concedida" || p.outcome === "simulada");
  const refused = permissionLog.filter((p) => !["concedida", "simulada"].includes(p.outcome));

  return (
    <>
      <AnimatePresence>{intro && <Interlude onSkip={() => setIntro(false)} />}</AnimatePresence>

      <div className="mx-auto max-w-5xl space-y-10 px-5 pt-[calc(var(--safe-top)+2rem)] pb-16 lg:px-0 lg:pt-14">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: intro ? 0 : 1, y: intro ? 16 : 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
            <ShieldAlert className="size-3.5" aria-hidden /> Atividade de conscientização
          </span>
          <h1 className="max-w-3xl text-[2rem] leading-[1.06] font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl">
            Você sabe quais informações acabou de disponibilizar?
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Este painel foi montado no seu próprio aparelho, com o que o Bora Peba recebeu nesta sessão. Nada aqui foi
            enviado a um servidor.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>Legenda:</span>
            <OriginBadge origin="real" />
            <OriginBadge origin="simulado" />
            <OriginBadge origin="navegador" />
          </div>
        </motion.header>

        {/* Painel principal */}
        <motion.section
          aria-label="Informações disponibilizadas"
          initial="hidden"
          animate={intro ? "hidden" : "show"}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}
          className="grid gap-4 md:grid-cols-6"
        >
          <Tile className="md:col-span-2" title="Foto" icon={Camera} origin={photo?.origin}>
            {photo ? (
              <div className="space-y-3">
                <img src={photo.dataUrl} alt="Foto fornecida nesta sessão" className="aspect-square w-full rounded-2xl object-cover" />
                <p className="text-xs text-muted">Capturada às {formatClock(photo.capturedAt)}</p>
              </div>
            ) : (
              <Missing icon={ImageOff} text="Nenhuma foto foi fornecida." />
            )}
          </Tile>

          <Tile className="md:col-span-4" title="Localização" icon={MapPin} origin={location?.origin}>
            {location ? (
              <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
                <StylizedMap
                  className="aspect-[4/3] rounded-2xl"
                  markers={[]}
                  user={{ coords: location.coords, accuracy: location.accuracy, origin: location.origin }}
                />
                <dl className="space-y-3 text-sm">
                  <Field label="Latitude" mono>
                    {formatCoordinate(location.coords.lat, "lat")}
                  </Field>
                  <Field label="Longitude" mono>
                    {formatCoordinate(location.coords.lng, "lng")}
                  </Field>
                  <Field label="Precisão estimada">
                    ± {Math.round(location.accuracy).toLocaleString("pt-BR")} m
                    <span className="mt-0.5 block text-xs font-normal text-muted">{describeAccuracy(location.accuracy)}</span>
                  </Field>
                  <Field label="Obtida às">{formatClock(location.capturedAt)}</Field>
                </dl>
              </div>
            ) : (
              <Missing icon={MapPinOff} text="Nenhuma localização foi fornecida. Só a cidade escolhida." />
            )}
          </Tile>

          <Tile className="md:col-span-3" title="Aparelho e navegador" icon={Smartphone} origin="navegador">
            {device ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <Field label="Navegador" icon={Globe}>{device.browser}</Field>
                <Field label="Sistema operacional" icon={Cpu}>{device.os}</Field>
                <Field label="Resolução da tela" icon={Monitor}>
                  {device.screen}
                  <span className="block text-xs font-normal text-muted">densidade {device.pixelRatio}x</span>
                </Field>
                <Field label="Área visível">{device.viewport}</Field>
                <Field label="Idioma" icon={Languages}>{device.language}</Field>
                <Field label="Fuso horário">{device.timezone}</Field>
              </dl>
            ) : (
              <p className="text-sm text-muted">Lendo informações...</p>
            )}
            <p className="mt-4 rounded-xl bg-surface-2 p-3 text-xs leading-relaxed text-muted">
              Repare: nada disso pediu permissão. Qualquer site que você abre consegue ler essas informações.
            </p>
          </Tile>

          <Tile className="md:col-span-3" title="Horário da interação" icon={Clock} origin="navegador">
            <ol className="space-y-2.5 text-sm">
              {sessionStartedAt && <TimelineRow time={sessionStartedAt} label="Você abriu o Bora Peba" />}
              {training.startedAt && <TimelineRow time={training.startedAt} label="Atividade iniciada" />}
              {permissionLog.map((p) => (
                <TimelineRow key={p.id} time={p.at} label={`${p.permission === "camera" ? "Câmera" : "Localização"}: ${OUTCOME_LABEL[p.outcome].toLowerCase()}`} />
              ))}
              {openedAt && <TimelineRow time={openedAt} label="Este painel foi aberto" highlight />}
            </ol>
          </Tile>

          <Tile className="md:col-span-3" title="Permissões concedidas" icon={CheckCircle2}>
            <PermissionList items={granted} empty="Nenhuma permissão foi concedida." tone="ok" />
          </Tile>
          <Tile className="md:col-span-3" title="Permissões recusadas" icon={XCircle}>
            <PermissionList items={refused} empty="Nenhuma permissão foi recusada." tone="no" />
          </Tile>
        </motion.section>

        {/* Riscos */}
        <section aria-labelledby="riscos" className="space-y-4">
          <div className="space-y-1">
            <h2 id="riscos" className="text-2xl font-semibold tracking-tight">
              O que pode dar errado ao conceder permissões sem pensar
            </h2>
            <p className="text-muted">Nesta atividade, nada saiu do seu aparelho. Em um app mal-intencionado, sairia.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {RISKS.map((r, i) => (
              <motion.li
                key={r.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-border bg-surface p-4"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-danger/12 text-red-300">
                  <r.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-3 font-semibold leading-snug">{r.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{r.text}</p>
              </motion.li>
            ))}
          </ul>
        </section>

        {/* Mensagem final */}
        <motion.blockquote
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-primary/30 p-6 sm:p-10 surface-gradient"
        >
          <AlertTriangle className="mb-4 size-7 text-accent" aria-hidden />
          <p className="max-w-3xl text-xl leading-snug font-semibold tracking-tight text-balance sm:text-3xl">
            Uma interface bonita não é uma garantia de segurança.
          </p>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            Antes de conceder uma permissão, questione se aquela informação realmente é necessária para o serviço que você
            está utilizando.
          </p>
        </motion.blockquote>

        {/* Boas práticas rápidas */}
        <section aria-labelledby="praticas" className="grid gap-3 sm:grid-cols-3">
          <h2 id="praticas" className="sr-only">
            Boas práticas
          </h2>
          {[
            ["Pergunte o porquê", "Um app de eventos precisa da sua câmera? Se a resposta não for clara, recuse."],
            ["Prefira o mínimo", "Escolher a cidade manualmente costuma bastar. Use “somente desta vez” quando existir."],
            ["Revise com frequência", "Uma vez por mês, abra as permissões do navegador e do celular e remova o que não usa."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl bg-surface p-4">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </section>

        {/* Revogação */}
        <section aria-labelledby="revogar-titulo" className="scroll-mt-24 space-y-4" id="revogar">
          <div className="space-y-1">
            <h2 id="revogar-titulo" className="text-2xl font-semibold tracking-tight">
              Como revisar e revogar permissões
            </h2>
            <p className="text-muted">Se você concedeu câmera ou localização agora, vale remover a permissão deste site.</p>
          </div>
          <RevokeGuide />
        </section>

        <section className="grid gap-3 sm:grid-cols-2" aria-label="Encerrar">
          <EndSessionButton label="Apagar todos os dados e encerrar" redirectTo="/" />
          <Button variant="outline" block asChild>
            <Link href="/treinamento">
              <RotateCcw /> Refazer a atividade
            </Link>
          </Button>
        </section>
      </div>
    </>
  );
}

/** Transição de entrada: uma pausa deliberada antes de revelar o painel. */
function Interlude({ onSkip }: { onSkip: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[70] grid place-items-center bg-black px-6 text-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
      role="status"
      aria-live="polite"
    >
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "radial-gradient(60% 50% at 50% 50%, rgba(139,92,246,0.25), transparent 70%)" }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1.4 }}
        transition={{ duration: 2.4, ease: "easeOut" }}
      />
      <div className="relative space-y-3">
        <motion.p
          className="text-sm font-medium tracking-[0.25em] text-accent uppercase"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Experiência concluída
        </motion.p>
        <motion.p
          className="text-3xl font-semibold tracking-tight text-white sm:text-5xl"
          initial={{ opacity: 0, filter: "blur(8px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ delay: 0.9, duration: 0.8 }}
        >
          Agora, uma pausa.
        </motion.p>
      </div>
      <button
        type="button"
        onClick={onSkip}
        className="absolute bottom-[calc(2rem+var(--safe-bottom))] text-sm text-white/50 underline-offset-4 hover:text-white hover:underline"
      >
        Pular
      </button>
    </motion.div>
  );
}

function Tile({
  title,
  icon: Icon,
  origin,
  className,
  children,
}: {
  title: string;
  icon: typeof Camera;
  origin?: "real" | "simulado" | "navegador";
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.article
      variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } } }}
      className={cn("rounded-3xl border border-border bg-surface p-5", className)}
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 font-semibold">
          <Icon className="size-[18px] text-accent" aria-hidden />
          {title}
        </h2>
        {origin && <OriginBadge origin={origin} />}
      </header>
      {children}
    </motion.article>
  );
}

function Field({ label, children, mono, icon: Icon }: { label: string; children: ReactNode; mono?: boolean; icon?: typeof Camera }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-xs text-muted">
        {Icon && <Icon className="size-3.5" aria-hidden />}
        {label}
      </dt>
      <dd className={cn("mt-0.5 font-medium break-words", mono && "font-mono text-[0.8125rem]")}>{children}</dd>
    </div>
  );
}

function Missing({ icon: Icon, text }: { icon: typeof Camera; text: string }) {
  return (
    <div className="grid min-h-32 place-items-center rounded-2xl border border-dashed border-border-strong p-6 text-center">
      <div>
        <Icon className="mx-auto size-7 text-subtle" aria-hidden />
        <p className="mt-2 text-sm text-muted">{text}</p>
        <p className="mt-1 text-xs text-green-400">Boa escolha, se não era necessário.</p>
      </div>
    </div>
  );
}

function TimelineRow({ time, label, highlight }: { time: number; label: string; highlight?: boolean }) {
  return (
    <li className="flex items-baseline gap-3">
      <span className={cn("font-mono text-xs tabular-nums", highlight ? "text-accent" : "text-muted")}>{formatClock(time)}</span>
      <span className={highlight ? "font-medium" : ""}>{label}</span>
    </li>
  );
}

function PermissionList({ items, empty, tone }: { items: PermissionEvent[]; empty: string; tone: "ok" | "no" }) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-2">
      {items.map((p) => (
        <li key={p.id} className="flex items-start gap-3 rounded-2xl bg-surface-2 p-3 text-sm">
          {p.permission === "camera" ? (
            <Camera className={cn("mt-0.5 size-4 shrink-0", tone === "ok" ? "text-amber-300" : "text-muted")} aria-hidden />
          ) : (
            <MapPin className={cn("mt-0.5 size-4 shrink-0", tone === "ok" ? "text-amber-300" : "text-muted")} aria-hidden />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {p.permission === "camera" ? "Câmera" : "Localização"} · {OUTCOME_LABEL[p.outcome]}
            </p>
            {p.detail && <p className="text-xs text-muted">{p.detail}</p>}
          </div>
          <span className="font-mono text-xs text-subtle tabular-nums">{formatClock(p.at)}</span>
        </li>
      ))}
    </ul>
  );
}
