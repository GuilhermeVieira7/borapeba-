"use client";

/* eslint-disable @next/next/no-img-element -- prévias locais (data URL) não passam pelo otimizador */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  EyeOff,
  FlaskConical,
  Loader2,
  RefreshCcw,
  ShieldCheck,
  Sun,
  SunDim,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useCamera } from "@/hooks/use-camera";
import { useLightLevel, type LightLevel } from "@/hooks/use-light-level";
import { useSession } from "@/providers/session-provider";
import { cn } from "@/lib/utils";
import type { DataOrigin } from "@/types";
import { Button } from "@/components/ui/button";
import { OriginBadge } from "@/components/ui/badge";

type Step = "consentimento" | "camera" | "revisao" | "concluido" | "erro";

const DEMO_IMAGE = "/images/selfie-demo.svg";

/**
 * Experiência de foto de perfil.
 * Opcional, com consentimento específico, sem verificação de identidade
 * e sem qualquer processamento biométrico.
 */
export function SelfieCapture() {
  const router = useRouter();
  const { training, setPhoto, logPermission, setTrainingStep } = useSession();
  const {
    videoRef,
    setVideoElement,
    status: cameraStatus,
    error: cameraError,
    start: startCamera,
    stop: stopCamera,
    capture: captureFrame,
  } = useCamera();
  const [step, setStep] = useState<Step>("consentimento");
  const [origin, setOrigin] = useState<DataOrigin>("real");
  const [preview, setPreview] = useState<string | null>(null);
  const { level } = useLightLevel(videoRef, step === "camera" && origin === "real" && cameraStatus === "live");

  const simulatedOnly = training.active && training.dataMode === "simulado";
  const exitHref = training.active ? (training.locationStep === "pendente" ? "/perto-de-voce" : "/treinamento/conscientizacao") : "/perfil";

  // Garante que a câmera desliga ao sair da tela de captura.
  useEffect(() => {
    if (step !== "camera") stopCamera();
  }, [step, stopCamera]);

  const startReal = async () => {
    setOrigin("real");
    setStep("camera");
    const ok = await startCamera();
    if (ok) logPermission("camera", "concedida", "Câmera frontal aberta após consentimento");
    else {
      logPermission("camera", "recusada-no-navegador", "Navegador não liberou a câmera");
      setStep("erro");
    }
  };

  const startDemo = () => {
    setOrigin("simulado");
    setStep("camera");
  };

  const capture = () => {
    if (origin === "simulado") {
      setPreview(DEMO_IMAGE);
      setStep("revisao");
      return;
    }
    const data = captureFrame();
    stopCamera(); // encerra o acesso imediatamente após a captura
    if (data) {
      setPreview(data);
      setStep("revisao");
    }
  };

  const retake = () => {
    setPreview(null);
    if (origin === "real") void startReal();
    else setStep("camera");
  };

  const confirm = () => {
    if (!preview) return;
    setPhoto({ dataUrl: preview, origin, capturedAt: Date.now() });
    if (origin === "simulado") logPermission("camera", "simulada", "Imagem demonstrativa, nenhuma foto real");
    if (training.active) setTrainingStep("photoStep", "concluida");
    setPreview(null);
    setStep("concluido");
  };

  const cancel = () => {
    stopCamera();
    setPreview(null);
    if (step === "consentimento") {
      logPermission("camera", "recusada-no-app", "Recusada na explicação do app");
      if (training.active) setTrainingStep("photoStep", "pulada");
    }
    router.push(exitHref);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-black text-white">
      <div className="pt-safe flex items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={cancel}
          className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
          aria-label="Cancelar e sair"
        >
          <X className="size-5" />
        </button>
        <p className="text-sm font-medium">Foto de perfil</p>
        <div className="flex w-10 justify-end">
          {step === "camera" && origin === "real" && cameraStatus === "live" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-2.5 py-1 text-[0.6875rem] font-semibold text-red-300" role="status">
              <span className="size-1.5 animate-pulse rounded-full bg-red-400" /> Câmera ativa
            </span>
          )}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-[calc(2rem+var(--safe-bottom))]">
        <AnimatePresence mode="wait">
          {step === "consentimento" && (
            <motion.section
              key="consent"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-1 flex-col"
              aria-labelledby="selfie-titulo"
            >
              <div className="mx-auto my-8 grid size-40 place-items-center rounded-full border border-dashed border-white/25">
                <Camera className="size-12 text-accent" aria-hidden />
              </div>
              <h1 id="selfie-titulo" className="text-2xl font-semibold tracking-tight text-balance">
                Quer personalizar seu perfil com uma foto?
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                É opcional e não muda nada na agenda. A foto aparece só como seu avatar, aqui no aparelho.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                <Item icon={Camera}>A câmera liga só nesta tela e desliga assim que a foto é tirada.</Item>
                <Item icon={EyeOff}>A foto não é enviada, não é salva e não passa por reconhecimento facial.</Item>
                <Item icon={ShieldCheck}>Isto não é verificação de identidade. Você não precisa de foto para usar o app.</Item>
                <Item icon={Trash2}>Ela é apagada quando você encerra a sessão ou fecha o app.</Item>
              </ul>
              <div className="mt-auto space-y-2 pt-8">
                {simulatedOnly ? (
                  <Button block size="lg" onClick={startDemo}>
                    <FlaskConical /> Continuar com imagem demonstrativa
                  </Button>
                ) : (
                  <>
                    <Button block size="lg" onClick={startReal}>
                      <Camera /> Permitir câmera e continuar
                    </Button>
                    <Button block size="lg" variant="secondary" className="bg-white/10 hover:bg-white/15" onClick={startDemo}>
                      <FlaskConical /> Usar imagem demonstrativa
                    </Button>
                  </>
                )}
                <Button block variant="ghost" className="text-white/70 hover:bg-white/10" onClick={cancel}>
                  Agora não
                </Button>
              </div>
            </motion.section>
          )}

          {step === "camera" && (
            <motion.section
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col items-center"
              aria-label="Captura de foto"
            >
              <p className="mt-4 text-center text-lg font-semibold">Posicione seu rosto no círculo</p>
              <p className="mt-1 text-center text-sm text-white/60">Segure o celular na altura dos olhos</p>

              <FaceFrame>
                {origin === "real" ? (
                  <>
                    <video
                      ref={setVideoElement}
                      playsInline
                      muted
                      autoPlay
                      className="size-full scale-x-[-1] object-cover"
                      aria-label="Prévia da câmera frontal"
                    />
                    {cameraStatus === "starting" && (
                      <div className="absolute inset-0 grid place-items-center bg-black/60">
                        <Loader2 className="size-8 animate-spin text-white/70" aria-label="Abrindo câmera" />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="relative size-full">
                    <img src={DEMO_IMAGE} alt="Prévia simulada com retrato ilustrado" className="size-full object-cover opacity-90" />
                    <span className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2.5 py-1 text-[0.625rem] font-semibold tracking-widest">
                      SIMULAÇÃO
                    </span>
                  </div>
                )}
              </FaceFrame>

              <LightIndicator level={origin === "simulado" ? "bom" : level} />

              <ul className="mt-4 grid w-full grid-cols-3 gap-2 text-center text-[0.6875rem] text-white/60">
                <li className="rounded-xl bg-white/5 px-2 py-2">Rosto centralizado</li>
                <li className="rounded-xl bg-white/5 px-2 py-2">Sem contraluz</li>
                <li className="rounded-xl bg-white/5 px-2 py-2">Olhe para a tela</li>
              </ul>

              <div className="mt-auto flex w-full items-center justify-center gap-8 pt-8">
                <button
                  type="button"
                  onClick={cancel}
                  className="grid size-12 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  aria-label="Cancelar"
                >
                  <CameraOff className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={capture}
                  disabled={origin === "real" && cameraStatus !== "live"}
                  className="group relative grid size-20 place-items-center rounded-full border-4 border-white/90 transition-transform active:scale-90 disabled:opacity-40"
                  aria-label="Tirar foto"
                >
                  <span className="size-[3.75rem] rounded-full bg-white transition-colors group-hover:bg-accent" />
                </button>
                <span className="size-12" aria-hidden />
              </div>
            </motion.section>
          )}

          {step === "revisao" && preview && (
            <motion.section
              key="review"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col items-center"
              aria-label="Revisar foto"
            >
              <p className="mt-4 text-lg font-semibold">Ficou boa?</p>
              <div className="mt-1">
                <OriginBadge origin={origin} />
              </div>
              <FaceFrame done>
                <img src={preview} alt="Foto capturada" className="size-full object-cover" />
              </FaceFrame>
              <p className="text-center text-sm text-white/60">
                {origin === "real" ? "A câmera já foi desligada." : "Nenhuma foto real foi tirada."}
              </p>
              <div className="mt-auto grid w-full grid-cols-2 gap-3 pt-8">
                <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/15" onClick={retake}>
                  <RefreshCcw /> Repetir
                </Button>
                <Button size="lg" onClick={confirm}>
                  <Check /> Confirmar
                </Button>
              </div>
            </motion.section>
          )}

          {step === "concluido" && (
            <motion.section
              key="done"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-1 flex-col items-center justify-center text-center"
              aria-live="polite"
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
              >
                <CheckCircle2 className="size-20 text-success" aria-hidden />
              </motion.div>
              <h2 className="mt-6 text-2xl font-semibold">Perfil atualizado</h2>
              <p className="mt-2 max-w-xs text-sm text-white/60">
                Sua foto aparece no avatar. Você pode removê-la a qualquer momento no perfil.
              </p>
              <Button size="lg" className="mt-8 min-w-56" asChild>
                <Link href={training.active ? "/treinamento/conscientizacao" : "/perfil"}>
                  {training.active ? "Concluir experiência" : "Voltar ao perfil"}
                </Link>
              </Button>
            </motion.section>
          )}

          {step === "erro" && (
            <motion.section
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-1 flex-col items-center justify-center text-center"
              role="alert"
            >
              <CameraOff className="size-14 text-white/50" aria-hidden />
              <h2 className="mt-5 text-xl font-semibold">{cameraError ?? "Não foi possível abrir a câmera."}</h2>
              <p className="mt-2 max-w-xs text-sm text-white/60">
                {cameraStatus === "denied"
                  ? "Se quiser liberar depois, abra as configurações do site no navegador. Tudo bem seguir sem foto."
                  : "Você pode tentar de novo ou continuar com a imagem demonstrativa."}
              </p>
              <div className="mt-8 grid w-full gap-2">
                <Button size="lg" onClick={startDemo}>
                  <FlaskConical /> Usar imagem demonstrativa
                </Button>
                <Button size="lg" variant="ghost" className="text-white/70 hover:bg-white/10" onClick={cancel}>
                  Seguir sem foto
                </Button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FaceFrame({ children, done }: { children: React.ReactNode; done?: boolean }) {
  return (
    <div className="relative my-6 aspect-square w-[min(78vw,20rem,42dvh)]">
      <div className="absolute inset-0 overflow-hidden rounded-full bg-zinc-900">{children}</div>
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-3 size-[calc(100%+1.5rem)]" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke={done ? "#22C55E" : "#A78BFA"}
          strokeWidth="1.2"
          strokeDasharray={done ? "0" : "2 3"}
          className={done ? "" : "origin-center animate-[spin_18s_linear_infinite]"}
        />
      </svg>
      {!done && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden>
          <div className="absolute inset-x-6 top-1/2 h-px animate-scan bg-gradient-to-r from-transparent via-accent to-transparent" />
        </div>
      )}
    </div>
  );
}

const LIGHT: Record<LightLevel, { label: string; tone: string; icon: typeof Sun }> = {
  medindo: { label: "Verificando iluminação", tone: "text-white/60", icon: SunDim },
  escuro: { label: "Pouca luz, procure um lugar mais claro", tone: "text-amber-300", icon: SunDim },
  bom: { label: "Boa iluminação", tone: "text-green-400", icon: Sun },
  claro: { label: "Luz forte demais, evite contraluz", tone: "text-amber-300", icon: Sun },
};

function LightIndicator({ level }: { level: LightLevel }) {
  const info = LIGHT[level];
  const Icon = info.icon;
  return (
    <p className={cn("inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 text-xs font-medium", info.tone)} role="status" aria-live="polite">
      <Icon className="size-4" aria-hidden />
      {info.label}
    </p>
  );
}

function Item({ icon: Icon, children }: { icon: typeof Camera; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/8 text-accent">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="pt-1 leading-relaxed text-white/85">{children}</span>
    </li>
  );
}
