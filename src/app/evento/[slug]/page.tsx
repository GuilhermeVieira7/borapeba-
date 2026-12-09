import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EVENTS, getEventBySlug } from "@/data/events";
import { EventDetail } from "@/components/event/event-detail";

export function generateStaticParams() {
  return EVENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/evento/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) return { title: "Evento não encontrado" };
  return {
    title: event.title,
    description: event.tagline,
    openGraph: { title: event.title, description: event.tagline },
  };
}

export default async function EventPage({ params }: PageProps<"/evento/[slug]">) {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();
  return <EventDetail event={event} />;
}
