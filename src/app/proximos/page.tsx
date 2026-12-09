import type { Metadata } from "next";
import { UpcomingView } from "@/components/upcoming/upcoming-view";

export const metadata: Metadata = { title: "Próximos eventos", description: "Agenda dos próximos dias em Parauapebas." };

export default function UpcomingPage() {
  return <UpcomingView />;
}
