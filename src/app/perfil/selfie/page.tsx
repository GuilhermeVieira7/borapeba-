import type { Metadata } from "next";
import { SelfieCapture } from "@/components/camera/selfie-capture";

export const metadata: Metadata = { title: "Foto de perfil", robots: { index: false } };

export default function SelfiePage() {
  return <SelfieCapture />;
}
