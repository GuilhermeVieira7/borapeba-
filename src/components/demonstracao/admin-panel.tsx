"use client";

/* eslint-disable @next/next/no-img-element -- fotos vêm de rota autenticada com no-store, fora do otimizador */
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Play,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { describeAccuracy, formatCoordinate } from "@/lib/geo";
import { cn } from "@/lib/utils";
import {
  ACTIVITY_DURATIONS,
  PERMISSION_LABELS,
  type PanelData,
  type PermissionState,
  type SubmissionView,
} from "@/lib/demonstracao/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const LeafletMap = dynamic(() => import("./leaflet-map").then((m) => m.LeafletMap), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-sm text-subtle">
      <Loader2 className="size-6 animate-spin" aria-label="Carregando o mapa" />
    </div>
  ),
});

const REFRESH_MS = 5000;
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "medium" });
const timeFmt = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

type Session = { configurado: boolean; autenticado: boolean } | null;

export function AdminPanel() {
  const [session, setSession] = useState<Session>(null);

  useEffect(() => {
    fetch("/api/demonstracao/professor/sessao", { cache: "no-store" })
      .then((r) => r.json())
      .then(setSession)
      .catch(() => setSession({ configurado: true, autenticado: false }));
  }, []);

  if (session === null) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="size-7 animate-spin text-muted" aria-label="Carregando" />
      </div>
    );
  }
  if (!session.autenticado) {
    return <Login configured={session.configurado} onAuthenticated={() => setSession({ configurado: true, autenticado: true })} />;
  }
  return <Dashboard onLogout={() => setSession({ configurado: true, autenticado: false })} />;
}

/* ---------------- Login ---------------- */

function Login({ configured, onAuthenticated }: { configured: boolean; onAuthenticated: () => void }) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/demonstracao/professor/sessao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: user, senha: password }),
      });
      const data = await res.json();
      if (res.ok) onAuthenticated();
      else setError(data.erro ?? "Não foi possível entrar.");
    } catch {
      setError("Sem conexão com o servidor.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-5">
      <div className="w-full space-y-6">
        <div className="space-y-2 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/15 text-accent">
            <Lock className="size-6" aria-hidden />
          </span>
          <h1 className="text-2xl font-semibold">Painel do professor</h1>
          <p className="text-sm text-muted">Acesso restrito ao responsável pela demonstração.</p>
        </div>

        {!configured ? (
          <div className="flex gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-4 text-sm">
            <AlertTriangle className="size-5 shrink-0 text-amber-300" aria-hidden />
            <p>
              O acesso ainda não foi configurado no servidor. Defina as variáveis <code>PROFESSOR_SENHA</code> e{" "}
              <code>PROFESSOR_SESSAO_SEGREDO</code> na hospedagem (veja o README).
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="Usuário"
              autoComplete="username"
              className="h-11 w-full rounded-full border border-border-strong bg-surface px-4 outline-none focus:border-primary"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              autoComplete="current-password"
              className="h-11 w-full rounded-full border border-border-strong bg-surface px-4 outline-none focus:border-primary"
            />
            {error && <p className="text-sm text-red-300">{error}</p>}
            <Button type="submit" size="lg" block disabled={busy || !password}>
              {busy ? <Loader2 className="animate-spin" /> : <Lock />} Entrar
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [data, setData] = useState<PanelData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [auto, setAuto] = useState(true);
  const [starting, setStarting] = useState(false);
  const [minutes, setMinutes] = useState<number>(60);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/demonstracao/professor/painel", { cache: "no-store" });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const json = (await res.json()) as PanelData;
      setData(json);
      setError(null);
    } catch {
      setError("Falha ao atualizar. Nova tentativa em instantes.");
    }
  }, [onLogout]);

  useEffect(() => {
    // load() é assíncrono: o estado só muda após a resposta, fora do corpo do efeito.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [auto, load]);

  const startActivity = async () => {
    setStarting(true);
    try {
      const res = await fetch("/api/demonstracao/professor/atividade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutos: minutes }),
      });
      if (res.ok) await load();
    } finally {
      setStarting(false);
    }
  };

  const endActivity = async () => {
    await fetch("/api/demonstracao/professor/atividade", { method: "DELETE" });
    setSelectedId(null);
    await load();
  };

  const deleteOne = async (id: string) => {
    await fetch(`/api/demonstracao/professor/envios/${id}`, { method: "DELETE" });
    if (selectedId === id) setSelectedId(null);
    await load();
  };

  const logout = async () => {
    await fetch("/api/demonstracao/professor/sessao", { method: "DELETE" });
    onLogout();
  };

  const envios = useMemo(() => data?.envios ?? [], [data]);
  const points = useMemo(
    () =>
      envios
        .filter((e) => e.localizacao)
        .map((e) => ({
          id: e.id,
          lat: e.localizacao!.lat,
          lng: e.localizacao!.lng,
          accuracy: e.localizacao!.accuracy,
          label: e.apelido ?? "Participante",
          simulado: e.simulado,
        })),
    [envios],
  );

  const stats = useMemo(() => {
    const perm = (get: (e: SubmissionView) => PermissionState, value: PermissionState) =>
      envios.filter((e) => get(e) === value).length;
    return {
      total: envios.length,
      fotos: envios.filter((e) => e.temFoto || e.simulado).length,
      locais: envios.filter((e) => e.localizacao).length,
      cameraConcedida: perm((e) => e.permissoes.camera, "concedida"),
      cameraRecusada: envios.length - perm((e) => e.permissoes.camera, "concedida") - perm((e) => e.permissoes.camera, "simulada"),
    };
  }, [envios]);

  if (!data) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="size-7 animate-spin text-muted" aria-label="Carregando" />
      </div>
    );
  }

  const activity = data.atividade;
  const storageWarning = data.armazenamento.tipo !== "redis";

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 pt-6 pb-16 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-accent">
            <ShieldCheck className="size-3.5" aria-hidden /> Painel do professor
          </span>
          <h1 className="mt-2 text-2xl font-semibold">Demonstração supervisionada</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={auto ? "secondary" : "outline"}
            size="sm"
            onClick={() => setAuto((v) => !v)}
            aria-pressed={auto}
            title={auto ? "Atualização automática ligada" : "Atualização automática desligada"}
          >
            <RefreshCw className={cn("size-4", auto && "animate-spin [animation-duration:3s]")} /> {auto ? "Automático" : "Pausado"}
          </Button>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut /> Sair
          </Button>
        </div>
      </header>

      {storageWarning && (
        <div className="flex gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-4 text-sm">
          <AlertTriangle className="size-5 shrink-0 text-amber-300" aria-hidden />
          <p>
            Armazenamento <b>temporário</b> em uso: a demonstração funciona, mas na Vercel os envios podem não aparecer todos
            aqui (instâncias diferentes). Para um painel confiável, configure um Redis (veja o README). Nada é gravado em disco
            e tudo expira sozinho.
          </p>
        </div>
      )}
      {error && <p className="text-sm text-amber-300">{error}</p>}

      {activity ? (
        <ActivityBar activity={activity} onEnd={endActivity} />
      ) : (
        <section className="space-y-4 rounded-3xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <Play className="size-5 text-accent" aria-hidden />
            <h2 className="font-semibold">Iniciar uma atividade</h2>
          </div>
          <p className="text-sm text-muted">
            Ao iniciar, um código é gerado para os participantes. Qualquer atividade anterior e seus dados são apagados.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-muted">
              Duração
              <select
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="ml-2 h-10 rounded-full border border-border-strong bg-surface px-3 text-foreground outline-none focus:border-primary"
              >
                {ACTIVITY_DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} minutos
                  </option>
                ))}
              </select>
            </label>
            <Button onClick={startActivity} disabled={starting || storageWarning}>
              {starting ? <Loader2 className="animate-spin" /> : <Play />} Iniciar atividade
            </Button>
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={Users} label="Participantes" value={stats.total} />
        <Stat icon={Camera} label="Com foto" value={stats.fotos} />
        <Stat icon={MapPin} label="Com localização" value={stats.locais} />
        <Stat icon={CheckCircle2} label="Câmera concedida" value={stats.cameraConcedida} />
      </section>

      {activity && points.length > 0 && (
        <section className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="flex items-center gap-2 border-b border-border px-5 py-3">
            <MapPin className="size-4 text-accent" aria-hidden />
            <h2 className="text-sm font-semibold">Mapa das localizações</h2>
          </div>
          <div className="h-[22rem]">
            <LeafletMap points={points} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">Envios {envios.length > 0 && <span className="text-subtle">({envios.length})</span>}</h2>
        {envios.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-strong p-10 text-center text-sm text-muted">
            {activity ? "Aguardando os primeiros envios. Esta lista atualiza sozinha." : "Inicie uma atividade para receber envios."}
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            <AnimatePresence initial={false}>
              {envios.map((e) => (
                <SubmissionCard
                  key={e.id}
                  submission={e}
                  selected={selectedId === e.id}
                  onSelect={() => setSelectedId((id) => (id === e.id ? null : e.id))}
                  onDelete={() => deleteOne(e.id)}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <p className="text-center text-xs text-subtle">
        Última atualização: {dateTimeFmt.format(new Date(data.geradoEm))} · Armazenamento: {data.armazenamento.descricao}
      </p>
    </div>
  );
}

function ActivityBar({ activity, onEnd }: { activity: NonNullable<PanelData["atividade"]>; onEnd: () => void }) {
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const temCodigo = Boolean(activity.codigo);
  const link =
    typeof window !== "undefined"
      ? `${window.location.origin}/demonstracao${temCodigo ? `?codigo=${activity.codigo}` : ""}`
      : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard indisponível */
    }
  };

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-primary/30 bg-primary/[0.06] p-5">
      <div className="space-y-1">
        {temCodigo ? (
          <>
            <p className="text-xs text-muted">Código da atividade</p>
            <p className="font-mono text-3xl font-semibold tracking-[0.25em] text-accent">{activity.codigo}</p>
          </>
        ) : (
          <>
            <p className="text-xs text-muted">Atividade</p>
            <p className="text-2xl font-semibold text-accent">Aberta — sem código</p>
            <p className="text-xs text-muted">Os participantes entram direto pelo link ou pela tela inicial.</p>
          </>
        )}
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Clock className="size-3.5" aria-hidden /> Expira às {timeFmt.format(new Date(activity.expiraEm))} — os dados são
          apagados automaticamente.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={copy}>
          {copied ? <CheckCircle2 /> : <Copy />} {copied ? "Link copiado" : "Copiar link"}
        </Button>
        {confirming ? (
          <span className="flex items-center gap-2">
            <Button variant="danger" size="sm" onClick={onEnd}>
              <Trash2 /> Confirmar: apagar tudo
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
          </span>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>
            <Trash2 /> Encerrar e apagar dados
          </Button>
        )}
      </div>
    </section>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <Icon className="size-4 text-accent" aria-hidden />
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function PermBadge({ state }: { state: PermissionState }) {
  const variant = state === "concedida" ? "warning" : state === "simulada" ? "primary" : "outline";
  const Icon = state === "concedida" ? CheckCircle2 : state === "simulada" ? ShieldCheck : XCircle;
  return (
    <Badge variant={variant}>
      <Icon className="size-3" aria-hidden /> {PERMISSION_LABELS[state]}
    </Badge>
  );
}

function SubmissionCard({
  submission: e,
  selected,
  onSelect,
  onDelete,
}: {
  submission: SubmissionView;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={cn(
        "space-y-3 rounded-3xl border bg-surface p-4 transition-colors",
        selected ? "border-primary" : "border-border",
      )}
    >
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSelect}
          className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-surface-2"
          aria-label="Destacar no mapa"
        >
          {e.fotoUrl ? (
            <img src={e.fotoUrl} alt={`Foto de ${e.apelido ?? "participante"}`} className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-subtle">
              <Camera className="size-6" aria-hidden />
            </span>
          )}
          {e.simulado && (
            <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[0.625rem] text-white">simulado</span>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{e.apelido ?? "Participante anônimo"}</p>
          <p className="text-xs text-muted">{dateTimeFmt.format(new Date(e.recebidoEm))}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <PermBadge state={e.permissoes.camera} />
            <PermBadge state={e.permissoes.localizacao} />
          </div>
        </div>
      </div>

      {e.localizacao && (
        <button type="button" onClick={onSelect} className="block w-full rounded-2xl bg-surface-2 p-3 text-left text-xs">
          <span className="flex items-center gap-1.5 font-medium text-accent">
            <MapPin className="size-3.5" aria-hidden /> {formatCoordinate(e.localizacao.lat, "lat")},{" "}
            {formatCoordinate(e.localizacao.lng, "lng")}
          </span>
          <span className="mt-1 block text-muted">
            ± {Math.round(e.localizacao.accuracy)} m — {describeAccuracy(e.localizacao.accuracy)}
          </span>
        </button>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-subtle">
          Envio: {timeFmt.format(new Date(e.recebidoEm))}
          {e.capturadaEm && ` · captura: ${timeFmt.format(new Date(e.capturadaEm))}`}
        </span>
        {confirming ? (
          <span className="flex items-center gap-1">
            <Button variant="danger" size="sm" onClick={onDelete}>
              <Trash2 /> Apagar
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              Não
            </Button>
          </span>
        ) : (
          <Button variant="ghost" size="icon-sm" onClick={() => setConfirming(true)} aria-label="Apagar este envio">
            <Trash2 />
          </Button>
        )}
      </div>
    </motion.li>
  );
}
