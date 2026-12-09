import type { Metadata } from "next";
import { ParticipantFlow } from "@/components/demonstracao/participant-flow";

export const metadata: Metadata = {
  title: "Demonstração supervisionada",
  description: "Atividade supervisionada de segurança da informação, com consentimento explícito.",
  robots: { index: false, follow: false },
};

export default function DemonstracaoPage() {
  return <ParticipantFlow />;
}
