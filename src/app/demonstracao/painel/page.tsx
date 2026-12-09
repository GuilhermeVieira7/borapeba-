import type { Metadata } from "next";
import { AdminPanel } from "@/components/demonstracao/admin-panel";

export const metadata: Metadata = {
  title: "Painel do professor",
  description: "Acesso restrito ao professor responsável pela demonstração.",
  robots: { index: false, follow: false },
};

export default function PainelPage() {
  return <AdminPanel />;
}
