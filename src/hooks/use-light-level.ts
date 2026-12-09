"use client";

import { useEffect, useState, type RefObject } from "react";

export type LightLevel = "medindo" | "escuro" | "bom" | "claro";

/**
 * Estima a iluminação pela luminância média de um quadro reduzido (24×24).
 * Não detecta rostos nem extrai qualquer característica biométrica.
 */
export function useLightLevel(videoRef: RefObject<HTMLVideoElement | null>, active: boolean) {
  const [level, setLevel] = useState<LightLevel>("medindo");
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 24;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const id = window.setInterval(() => {
      const video = videoRef.current;
      if (!ctx || !video || video.readyState < 2) return;
      ctx.drawImage(video, 0, 0, 24, 24);
      const { data } = ctx.getImageData(0, 0, 24, 24);
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      const avg = sum / (data.length / 4) / 255;
      setValue(avg);
      setLevel(avg < 0.22 ? "escuro" : avg > 0.78 ? "claro" : "bom");
    }, 450);
    return () => window.clearInterval(id);
  }, [active, videoRef]);

  return { level: active ? level : "medindo", value };
}
