"use client";

/* eslint-disable @next/next/no-img-element -- prévias locais (data URL) não passam pelo otimizador */
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Clock,
  FlaskConical,
  GraduationCap,
  Loader2,
  Lock,
  MapPin,
  MapPinOff,
  RefreshCcw,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCamera, type CameraStatus } from "@/hooks/use-camera";
import { useGeolocation, type GeoStatus } from "@/hooks/use-geolocation";
import { SIMULATED_SPOTS, jitter } from "@/data/simulated";
import { describeAccuracy, formatCoordinate } from "@/lib/geo";
import { cn } from "@/lib/utils";
import {
  PERMISSION_LABELS,
  type PermissionState,
  type SharedLocation,
  type SubmissionInput,
} from "@/lib/demonstracao/types";
import { Button } from "@/components/ui/button";
import { OriginBadge } from "@/components/ui/badge";

type Step = "entrada" | "camera" | "localizacao" | "revisao" | "enviando" | "enviado" | "apagado";

interface ActivityInfo {
  codigo: string;
  titulo: string;
  expiraEm: string;
}

const DEMO_IMAGE = "/images/selfie-demo.svg";
const COUNTDOWN_SECONDS = 3;

const timeFmt = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "medium" });

const cameraFailure = (status: CameraStatus): PermissionState => (status === "denied" ? "bloqueada" : "indisponivel");
const geoFailure = (status: GeoStatus): PermissionState => (status === "denied" ? "bloqueada" : "indisponivel");

/**
 * Fluxo do participante na demonstração supervisionada.
 *
 * 1. Código da atividade + autorizações específicas (câmera, localização e envio ao professor).
 * 2. Câmera: só liga após o toque em "Ativar câmera"; contagem visível de 3 s; câmera desligada após a foto.
 * 3. Localização: leitura única, após o toque em "Compartilhar localização".
 * 4. Revisão: a pessoa vê exatamente o que será enviado. Nada sai do aparelho antes do toque em "Enviar".
 * 5. Confirmação, com opção de apagar o próprio envio na hora.
 */
export function ParticipantFlow() {
  const camera = useCamera();
  const geo = useGeolocation();

  const [step, setStep] = useState<Step>("entrada");
  const [code, setCode] = useState("");
  const [activity, setActivity] = useState<ActivityInfo | null>(null);
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  const [nickname, setNickname] = useState("");
  const [simulated, setSimulated] = useState(false);
  const [consentCamera, setConsentCamera] = useState(false);
  const [consentLocation, setConsentLocation] = useState(false);
  const [consentTransmit, setConsentTransmit] = useState(false);
  const [consentAt, setConsentAt] = useState<string | null>(null);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [capturedAt, setCapturedAt] = useState<string | null>(null);
  const [cameraPerm, setCameraPerm] = useState<PermissionState>("recusada");
  const [location, setLocation] = useState<SharedLocation | null>(null);
  const [locationPerm, setLocationPerm] = useState<PermissionState>("recusada");

  const [sendError, setSendError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ id: string; token: string; expiraEm: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Abertura pelo link do professor (?codigo=XXXXXX): valida o código e, quando ele confere,
  // vai direto para a tela de pedido (ativar câmera), pulando a apresentação. O diálogo do
  // navegador continua sendo o consentimento explícito de cada permissão, e o envio ao
  // professor ainda exige a autorização específica na revisão.
  const autoRef = useRef(false);
  const startedRef = useRef(false);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("codigo");
    if (fromUrl) {
      autoRef.current = true;
      void verifyCode(fromUrl);
    }
  }, []);

  useEffect(() => {
    if (!activity || !autoRef.current || startedRef.current || simulated || step !== "entrada") return;
    startedRef.current = true;
    setStep("camera");
    void startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activity, simulated, step]);

  useEffect(() => {
    if (step === "localizacao" && autoRef.current && geo.status === "idle" && !location) void shareLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Contagem regressiva visível. Ao chegar a zero, captura um quadro e desliga a câmera.
  useEffect(() => {
    if (countdown === null) return;
    const timer = setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1);
        return;
      }
      const shot = camera.capture(480);
      camera.stop();
      setCountdown(null);
      if (shot) {
        setPhoto(shot);
        setCapturedAt(new Date().toISOString());
        setCameraPerm("concedida");
      } else {
        setCameraPerm("indisponivel");
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, camera]);

  async function verifyCode(value: string) {
    const normalized = value.trim().toUpperCase();
    setCode(normalized);
    if (!normalized) return;
    setChecking(true);
    setCodeError(null);
    try {
      const res = await fetch(`/api/demonstracao/atividade?codigo=${encodeURIComponent(normalized)}`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.ativa) setActivity({ codigo: normalized, titulo: data.titulo, expiraEm: data.expiraEm });
      else {
        setActivity(null);
        setCodeError(data.erro ?? "Código não encontrado.");
      }
    } catch {
      setCodeError("Sem conexão com o servidor.");
    } finally {
      setChecking(false);
    }
  }

  const discardLocalData = () => {
    camera.stop();
    setCountdown(null);
    setPhoto(null);
    setCapturedAt(null);
    setLocation(null);
    setCameraPerm("recusada");
    setLocationPerm("recusada");
  };

  const begin = () => {
    discardLocalData();
    setConsentAt(new Date().toISOString());
    if (simulated) {
      const spot = SIMULATED_SPOTS[Math.floor(Math.random() * SIMULATED_SPOTS.length)];
      setCameraPerm("simulada");
      setLocationPerm("simulada");
      setCapturedAt(new Date().toISOString());
      setLocation({ ...jitter(spot.coords), accuracy: 35 });
      setStep("revisao");
      return;
    }
    if (consentCamera) setStep("camera");
    else if (consentLocation) setStep("localizacao");
    else setStep("revisao");
  };

  const afterCamera = () => setStep(consentLocation || autoRef.current ? "localizacao" : "revisao");

  const startCamera = async () => {
    setPhoto(null);
    const ok = await camera.start();
    // Tocar em "Ativar câmera" e permitir no navegador é a autorização de captura.
    if (ok) {
      setConsentCamera(true);
      setCountdown(COUNTDOWN_SECONDS);
    } else setCameraPerm(cameraFailure(camera.status));
  };

  const skipCamera = () => {
    camera.stop();
    setCountdown(null);
    setPhoto(null);
    if (cameraPerm !== "bloqueada" && cameraPerm !== "indisponivel") setCameraPerm("recusada");
    afterCamera();
  };

  const shareLocation = async () => {
    const { result, status } = await geo.request();
    if (result) {
      setLocation({ ...result.coords, accuracy: result.accuracy });
      setLocationPerm("concedida");
      setConsentLocation(true);
      setStep("revisao");
    } else if (status !== "requesting") {
      setLocationPerm(geoFailure(status));
    }
  };

  const skipLocation = () => {
    setLocation(null);
    if (locationPerm !== "bloqueada" && locationPerm !== "indisponivel") setLocationPerm("recusada");
    setStep("revisao");
  };

  const send = async () => {
    if (!activity || !consentTransmit || !consentAt) return;
    setStep("enviando");
    setSendError(null);
    const body: SubmissionInput = {
      codigo: activity.codigo,
      apelido: nickname.trim() || undefined,
      simulado: simulated,
      consentimento: {
        camera: simulated || consentCamera,
        localizacao: simulated || consentLocation,
        transmissao: true,
        aceitoEm: consentAt,
      },
      permissoes: { camera: cameraPerm, localizacao: locationPerm },
      foto: !simulated && photo ? photo : undefined,
      localizacao: location ?? undefined,
      capturadaEm: capturedAt ?? undefined,
    };
    try {
      const res = await fetch("/api/demonstracao/envios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro ?? "Não foi possível enviar.");
      setReceipt({ id: data.id, token: data.tokenExclusao, expiraEm: data.expiraEm });
      // A cópia local deixa de ser necessária.
      setPhoto(null);
      setStep("enviado");
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Não foi possível enviar.");
      setStep("revisao");
    }
  };

  const deleteMine = async () => {
    if (!receipt) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/demonstracao/envios/${receipt.id}`, {
        method: "DELETE",
        headers: { "x-token-exclusao": receipt.token },
      });
      if (res.ok) {
        setReceipt(null);
        discardLocalData();
        setStep("apagado");
      }
    } finally {
      setDeleting(false);
    }
  };

  const cancelAll = () => {
    discardLocalData();
    setStep("entrada");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 pt-6 pb-16 lg:px-0 lg:pt-12">
      <header className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-accent">
          <GraduationCap className="size-3.5" aria-hidden /> Demonstração supervisionada
        </span>
        <h1 className="text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
          {activity?.titulo ?? "Demonstração de segurança da informação"}
        </h1>
        {activity && (
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <Clock className="size-4" aria-hidden /> Dados apagados automaticamente às{" "}
            {timeFmt.format(new Date(activity.expiraEm))}, ao fim da atividade.
          </p>
        )}
      </header>

      <StepIndicator step={step} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step === "enviando" ? "revisao" : step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="space-y-5"
        >
          {step === "entrada" && (
            <>
              <section className="space-y-3 rounded-3xl border border-border bg-surface p-5">
                <h2 className="font-semibold">Como funciona</h2>
                <ul className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
                  <Item icon={Camera}>Se você autorizar, a câmera abre e tira <b>uma foto</b> após uma contagem de 3 segundos.</Item>
                  <Item icon={MapPin}>Se você autorizar, sua localização é lida <b>uma única vez</b>.</Item>
                  <Item icon={ShieldCheck}>
                    Você revisa tudo antes. <b>Nada é enviado</b> até você tocar em &quot;Enviar ao professor&quot;.
                  </Item>
                  <Item icon={Lock}>
                    Só o professor responsável vê os dados, em um painel protegido por senha. As fotos não ficam públicas.
                  </Item>
                  <Item icon={Trash2}>Tudo é apagado automaticamente ao fim da atividade, e você pode apagar o seu envio antes.</Item>
                </ul>
              </section>

              <section className="space-y-3">
                <label htmlFor="codigo" className="font-semibold">
                  Código da atividade
                </label>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void verifyCode(code);
                  }}
                >
                  <input
                    id="codigo"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase());
                      setActivity(null);
                    }}
                    placeholder="Ex.: 7KQ2MX"
                    autoComplete="off"
                    autoCapitalize="characters"
                    maxLength={12}
                    className="h-11 min-w-0 flex-1 rounded-full border border-border-strong bg-surface px-4 font-mono tracking-[0.2em] uppercase outline-none focus:border-primary"
                  />
                  <Button type="submit" variant="secondary" disabled={!code || checking}>
                    {checking ? <Loader2 className="animate-spin" /> : <Check />} Verificar
                  </Button>
                </form>
                {codeError && <p className="text-sm text-red-300">{codeError}</p>}
                {activity && (
                  <p className="flex items-center gap-1.5 text-sm text-green-400">
                    <CheckCircle2 className="size-4" aria-hidden /> Atividade em andamento encontrada.
                  </p>
                )}
                <p className="text-xs text-subtle">O professor mostra o código no início da atividade.</p>
              </section>

              <section className="space-y-2">
                <label htmlFor="apelido" className="font-semibold">
                  Nome ou apelido <span className="font-normal text-subtle">(opcional)</span>
                </label>
                <input
                  id="apelido"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={40}
                  placeholder="Como o professor pode identificar você"
                  className="h-11 w-full rounded-full border border-border-strong bg-surface px-4 outline-none focus:border-primary"
                />
              </section>

              <section className="space-y-3">
                <h2 className="font-semibold">Como você quer participar?</h2>
                <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                  <ModeCard
                    active={!simulated}
                    onSelect={() => setSimulated(false)}
                    title="Com meus dados, se eu autorizar"
                    description="Câmera e localização reais, cada uma com sua autorização."
                  />
                  <ModeCard
                    active={simulated}
                    onSelect={() => setSimulated(true)}
                    title="Com dados fictícios"
                    description="Nenhuma permissão é pedida. Uma imagem ilustrada e uma posição simulada são enviadas."
                  />
                </div>
              </section>

              {!simulated && (
                <fieldset className="space-y-2.5">
                  <legend className="mb-2 font-semibold">O que o app vai pedir</legend>
                  <ConsentBox checked={consentCamera} onChange={setConsentCamera}>
                    Ativar a <b>câmera frontal</b> para capturar uma foto, após uma contagem regressiva de 3 segundos.
                  </ConsentBox>
                  <ConsentBox checked={consentLocation} onChange={setConsentLocation}>
                    Ler <b>uma única vez</b> a minha localização (latitude, longitude e precisão).
                  </ConsentBox>
                  <p className="text-xs text-subtle">
                    O navegador pedirá cada permissão na hora. Você revisa tudo e confirma a autorização de envio ao professor
                    no fim, antes de qualquer transmissão. Câmera e localização são opcionais.
                  </p>
                </fieldset>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  size="lg"
                  disabled={!activity || (!simulated && !consentCamera && !consentLocation)}
                  onClick={begin}
                >
                  Continuar <ArrowRight />
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link href="/treinamento">Prefiro a atividade sem envio</Link>
                </Button>
              </div>
            </>
          )}

          {step === "camera" && (
            <section className="space-y-4">
              <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-[2rem] border border-border bg-surface">
                {photo ? (
                  <img src={photo} alt="Foto capturada" className="size-full object-cover" />
                ) : (
                  <video
                    ref={camera.setVideoElement}
                    playsInline
                    muted
                    className={cn("size-full scale-x-[-1] object-cover", camera.status !== "live" && "opacity-0")}
                  />
                )}
                {camera.status === "live" && !photo && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-1 text-xs font-semibold text-white">
                    <span className="size-1.5 animate-pulse rounded-full bg-white" aria-hidden /> Câmera ativa
                  </span>
                )}
                {countdown !== null && (
                  <div className="absolute inset-0 grid place-items-center bg-black/25">
                    <motion.span
                      key={countdown}
                      initial={{ scale: 1.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-8xl font-bold text-white tabular-nums drop-shadow-lg"
                      aria-hidden
                    >
                      {countdown}
                    </motion.span>
                  </div>
                )}
                {camera.status !== "live" && !photo && (
                  <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">
                    {camera.status === "starting" ? (
                      <Loader2 className="size-8 animate-spin" aria-label="Abrindo a câmera" />
                    ) : camera.error ? (
                      <span className="flex flex-col items-center gap-2">
                        <CameraOff className="size-8" aria-hidden /> {camera.error}
                      </span>
                    ) : (
                      <span className="flex flex-col items-center gap-2">
                        <Camera className="size-8" aria-hidden /> A câmera está desligada.
                      </span>
                    )}
                  </div>
                )}
              </div>

              <p aria-live="assertive" className="text-center text-sm font-medium">
                {countdown !== null
                  ? `A foto será tirada em ${countdown} segundo${countdown > 1 ? "s" : ""}.`
                  : photo
                    ? "Foto capturada. A câmera foi desligada."
                    : ""}
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                {!photo && camera.status !== "live" && camera.status !== "starting" && (
                  <Button onClick={startCamera}>
                    <Camera /> Ativar câmera
                  </Button>
                )}
                {photo && (
                  <>
                    <Button variant="secondary" onClick={startCamera}>
                      <RefreshCcw /> Tirar outra
                    </Button>
                    <Button onClick={afterCamera}>
                      <Check /> Usar esta foto
                    </Button>
                  </>
                )}
                <Button variant="ghost" onClick={skipCamera}>
                  <X /> {countdown !== null ? "Cancelar" : "Seguir sem foto"}
                </Button>
              </div>
              <p className="text-center text-xs text-subtle">
                Ao tocar em &quot;Ativar câmera&quot;, o navegador pede a permissão. Depois disso, a contagem de 3 segundos
                começa e a foto é tirada. Você pode cancelar durante a contagem.
              </p>
            </section>
          )}

          {step === "localizacao" && (
            <section className="space-y-4 rounded-3xl border border-border bg-surface p-5 text-center">
              <MapPin className="mx-auto size-10 text-accent" aria-hidden />
              <h2 className="text-lg font-semibold">Compartilhar localização</h2>
              <p className="text-sm text-muted">
                Ao tocar no botão, o navegador pede a permissão e lê sua posição uma vez. Ela só será enviada depois da sua
                revisão.
              </p>
              {geo.error && (
                <p className="flex items-center justify-center gap-1.5 text-sm text-red-300">
                  <MapPinOff className="size-4" aria-hidden /> {geo.error}
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={shareLocation} disabled={geo.status === "requesting"}>
                  {geo.status === "requesting" ? <Loader2 className="animate-spin" /> : <MapPin />} Compartilhar localização
                </Button>
                <Button variant="ghost" onClick={skipLocation}>
                  Seguir sem localização
                </Button>
              </div>
            </section>
          )}

          {(step === "revisao" || step === "enviando") && (
            <section className="space-y-4">
              <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-4 text-sm">
                <b>Confira antes de enviar.</b> Até aqui nada saiu do seu aparelho. Ao tocar em &quot;Enviar ao professor&quot;,
                somente os dados abaixo serão transmitidos.
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-3xl border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Fotografia</h3>
                    {simulated ? <OriginBadge origin="simulado" /> : photo && <OriginBadge origin="real" />}
                  </div>
                  {simulated || photo ? (
                    <img
                      src={simulated ? DEMO_IMAGE : (photo ?? undefined)}
                      alt={simulated ? "Imagem ilustrada de demonstração" : "Sua foto"}
                      className="aspect-square w-full rounded-2xl object-cover"
                    />
                  ) : (
                    <p className="grid aspect-square place-items-center rounded-2xl bg-surface-2 text-sm text-subtle">
                      Nenhuma foto será enviada.
                    </p>
                  )}
                </div>

                <div className="space-y-2 rounded-3xl border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Localização</h3>
                    {location && <OriginBadge origin={simulated ? "simulado" : "real"} />}
                  </div>
                  {location ? (
                    <dl className="space-y-2 text-sm">
                      <Row label="Latitude" value={formatCoordinate(location.lat, "lat")} />
                      <Row label="Longitude" value={formatCoordinate(location.lng, "lng")} />
                      <Row label="Precisão" value={`± ${Math.round(location.accuracy)} m`} />
                      <p className="pt-1 text-xs text-muted">{describeAccuracy(location.accuracy)}</p>
                    </dl>
                  ) : (
                    <p className="text-sm text-subtle">Nenhuma localização será enviada.</p>
                  )}
                </div>
              </div>

              <dl className="space-y-2 rounded-3xl border border-border bg-surface p-4 text-sm">
                <Row label="Câmera" value={PERMISSION_LABELS[cameraPerm]} />
                <Row label="Localização" value={PERMISSION_LABELS[locationPerm]} />
                <Row label="Nome ou apelido" value={nickname.trim() || "Não informado"} />
                {capturedAt && <Row label="Horário" value={dateTimeFmt.format(new Date(capturedAt))} />}
                <Row label="Destinatário" value="Professor responsável (painel protegido)" />
              </dl>

              <ConsentBox
                checked={consentTransmit}
                onChange={(v) => {
                  setConsentTransmit(v);
                  if (v) setConsentAt(new Date().toISOString());
                }}
                required
              >
                Autorizo o <b>envio</b> {simulated ? "dos dados fictícios" : "da foto e da localização acima"} ao{" "}
                <b>professor responsável</b> por esta atividade, para uso exclusivo na demonstração, com exclusão automática
                ao final.
              </ConsentBox>

              {sendError && <p className="text-sm text-red-300">{sendError}</p>}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" onClick={send} disabled={step === "enviando" || !consentTransmit}>
                  {step === "enviando" ? <Loader2 className="animate-spin" /> : <Send />} Enviar ao professor
                </Button>
                <Button size="lg" variant="ghost" onClick={cancelAll} disabled={step === "enviando"}>
                  <Trash2 /> Descartar sem enviar
                </Button>
              </div>
            </section>
          )}

          {step === "enviado" && receipt && (
            <section className="space-y-4 rounded-3xl border border-green-500/30 bg-green-500/[0.06] p-6 text-center">
              <CheckCircle2 className="mx-auto size-12 text-green-400" aria-hidden />
              <h2 className="text-xl font-semibold">Enviado ao professor</h2>
              <p className="text-sm text-muted">
                Seus dados serão apagados automaticamente às {timeFmt.format(new Date(receipt.expiraEm))}. Se mudar de ideia,
                apague agora (o botão só funciona enquanto esta tela estiver aberta).
              </p>
              <Button variant="danger" onClick={deleteMine} disabled={deleting}>
                {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Apagar meu envio agora
              </Button>
              <p className="text-xs text-subtle">
                Depois da atividade, revogue as permissões deste site no navegador. O guia está na{" "}
                <Link href="/treinamento" className="underline">
                  atividade de conscientização
                </Link>
                .
              </p>
            </section>
          )}

          {step === "apagado" && (
            <section className="space-y-3 rounded-3xl border border-border bg-surface p-6 text-center">
              <Trash2 className="mx-auto size-10 text-muted" aria-hidden />
              <h2 className="text-lg font-semibold">Seu envio foi apagado</h2>
              <p className="text-sm text-muted">A foto, a localização e o registro foram removidos do servidor.</p>
            </section>
          )}
        </motion.div>
      </AnimatePresence>

      {simulated && step !== "entrada" && (
        <p className="flex items-center gap-1.5 text-xs text-accent">
          <FlaskConical className="size-3.5" aria-hidden /> Modo de simulação: nenhum dado real é usado.
        </p>
      )}
    </div>
  );
}

const STEPS: { id: Step[]; label: string }[] = [
  { id: ["entrada"], label: "Autorizar" },
  { id: ["camera", "localizacao"], label: "Capturar" },
  { id: ["revisao", "enviando"], label: "Revisar" },
  { id: ["enviado", "apagado"], label: "Concluído" },
];

function StepIndicator({ step }: { step: Step }) {
  const current = STEPS.findIndex((s) => s.id.includes(step));
  return (
    <ol className="flex gap-2" aria-label="Etapas">
      {STEPS.map((s, i) => (
        <li key={s.label} className="flex-1" aria-current={i === current ? "step" : undefined}>
          <span className={cn("block h-1 rounded-full", i <= current ? "bg-primary" : "bg-surface-3")} />
          <span className={cn("mt-1.5 block text-xs", i === current ? "text-foreground" : "text-subtle")}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Item({ icon: Icon, children }: { icon: typeof Camera; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      <span>{children}</span>
    </li>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

function ConsentBox({
  checked,
  onChange,
  required,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl border bg-surface p-4 text-sm leading-relaxed",
        checked ? "border-primary/60" : "border-border",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
      />
      <span>
        {children}
        {required && <span className="ml-1 text-xs text-amber-300">(obrigatória para enviar)</span>}
      </span>
    </label>
  );
}

function ModeCard({
  active,
  onSelect,
  title,
  description,
}: {
  active: boolean;
  onSelect: () => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "rounded-2xl border p-4 text-left transition-colors",
        active ? "border-primary bg-primary/[0.08]" : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <span className="font-medium">{title}</span>
      <span className="mt-1.5 block text-sm leading-relaxed text-muted">{description}</span>
    </button>
  );
}
