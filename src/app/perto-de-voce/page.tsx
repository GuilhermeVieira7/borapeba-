import type { Metadata } from "next";
import { NearbyView } from "@/components/location/nearby-view";

export const metadata: Metadata = {
  title: "Perto de você",
  description: "Encontre experiências na sua região e personalize suas recomendações.",
};

export default function NearbyPage() {
  return <NearbyView />;
}
