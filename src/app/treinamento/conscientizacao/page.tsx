import type { Metadata } from "next";
import { AwarenessView } from "@/components/training/awareness-view";

export const metadata: Metadata = {
  title: "Você sabe quais informações acabou de disponibilizar?",
  robots: { index: false },
};

export default function AwarenessPage() {
  return <AwarenessView />;
}
