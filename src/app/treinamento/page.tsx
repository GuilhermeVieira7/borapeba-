import type { Metadata } from "next";
import { TrainingIntro } from "@/components/training/training-intro";

export const metadata: Metadata = {
  title: "Atividade de conscientização",
  description: "Treinamento sobre permissões de câmera e localização para participantes informados.",
  robots: { index: false },
};

export default function TrainingPage() {
  return <TrainingIntro />;
}
