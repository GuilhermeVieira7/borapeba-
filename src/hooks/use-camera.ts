"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "idle" | "starting" | "live" | "denied" | "unavailable" | "insecure" | "error";

/**
 * Acesso à câmera frontal com ciclo de vida explícito.
 *
 * Garantias:
 * - A câmera só liga quando `start()` é chamado (após consentimento na interface).
 * - `stop()` encerra todas as trilhas de mídia: o indicador de câmera do sistema apaga.
 * - A câmera é desligada automaticamente ao desmontar o componente,
 *   ao ocultar a aba e ao sair da página.
 * - Nenhum quadro é gravado, enviado ou analisado biometricamente.
 */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus((s) => (s === "live" || s === "starting" ? "idle" : s));
  }, []);

  const start = useCallback(async () => {
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unavailable");
      setError("Este navegador não oferece acesso à câmera.");
      return false;
    }
    if (!window.isSecureContext) {
      setStatus("insecure");
      setError("A câmera só funciona em conexões seguras (HTTPS).");
      return false;
    }
    setStatus("starting");
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 960 } },
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => undefined);
      }
      setStatus("live");
      return true;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setStatus("denied");
        setError("O acesso à câmera foi bloqueado no navegador.");
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setStatus("unavailable");
        setError("Nenhuma câmera foi encontrada neste aparelho.");
      } else if (name === "NotReadableError") {
        setStatus("error");
        setError("A câmera está sendo usada por outro aplicativo.");
      } else {
        setStatus("error");
        setError("Não foi possível abrir a câmera.");
      }
      return false;
    }
  }, []);

  /** Ref de callback: conecta o fluxo mesmo se o <video> montar depois da permissão. */
  const setVideoElement = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current;
      el.play().catch(() => undefined);
    }
  }, []);

  /** Captura um quadro quadrado e espelhado. A imagem fica só na memória. */
  const capture = useCallback((size = 640): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;
    const side = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - side) / 2;
    const sy = (video.videoHeight - side) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.86);
  }, []);

  // Desliga ao ocultar a aba e ao desmontar.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") stop();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stop);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [stop]);

  return { videoRef, setVideoElement, status, error, start, stop, capture };
}
