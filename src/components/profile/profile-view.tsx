"use client";

import Link from "next/link";
import {
  Bell,
  Camera,
  ChevronRight,
  Lock,
  MapPin,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { CATEGORIES } from "@/data/categories";
import { useEvents } from "@/hooks/use-events";
import { BROWSER_STATE_LABEL, useBrowserPermission } from "@/hooks/use-browser-permission";
import { useSession } from "@/providers/session-provider";
import { cn } from "@/lib/utils";
import { Badge, OriginBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CATEGORY_ICONS } from "@/components/events/category-icon";
import { EventCard } from "@/components/events/event-card";
import { CitySelectorButton } from "@/components/location/city-selector";
import { UserAvatar } from "./user-avatar";
import { EndSessionButton } from "./end-session-dialog";

export function ProfileView() {
  const s = useSession();
  const events = useEvents();
  const favorites = events?.filter((e) => s.favorites.includes(e.slug)).slice(0, 3) ?? [];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(s.displayName);
  const geoState = useBrowserPermission("geolocation");
  const camState = useBrowserPermission("camera");

  return (
    <div className="space-y-8 px-5 pt-6 lg:px-0 lg:pt-10">
      {/* Cabeçalho do perfil */}
      <section className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left" aria-label="Seu perfil">
        <div className="relative">
          <UserAvatar size={104} className="ring-4" />
          <Link
            href="/perfil/selfie"
            className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full border-4 border-background bg-primary text-white transition-transform hover:scale-105"
            aria-label={s.photo ? "Trocar foto de perfil" : "Adicionar foto de perfil"}
          >
            <Camera className="size-4" />
          </Link>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          {editing ? (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                s.setDisplayName(draft.trim() || "Visitante");
                setEditing(false);
              }}
            >
              <label htmlFor="nome" className="sr-only">
                Nome de exibição
              </label>
              <input
                id="nome"
                autoFocus
                value={draft}
                maxLength={40}
                onChange={(e) => setDraft(e.target.value)}
                className="h-11 min-w-0 flex-1 rounded-xl border border-border-strong bg-surface px-3 text-lg font-semibold outline-none focus:border-primary"
              />
              <Button type="submit" size="sm">
                Salvar
              </Button>
            </form>
          ) : (
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-semibold tracking-tight">{s.displayName}</h1>
              <button
                type="button"
                onClick={() => {
                  setDraft(s.displayName);
                  setEditing(true);
                }}
                className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-foreground"
                aria-label="Editar nome de exibição"
              >
                <Pencil className="size-4" />
              </button>
            </div>
          )}
          <CitySelectorButton className="text-muted" />
          {s.photo && (
            <div className="flex items-center justify-center gap-2 pt-1 sm:justify-start">
              <OriginBadge origin={s.photo.origin} />
              <button
                type="button"
                onClick={() => s.setPhoto(null)}
                className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground"
              >
                <Trash2 className="size-3.5" aria-hidden /> Remover foto
              </button>
            </div>
          )}
        </div>
      </section>

      {!s.photo && (
        <Link
          href="/perfil/selfie"
          className="group flex items-center gap-4 rounded-2xl border border-border surface-gradient p-4 transition-colors hover:border-primary/40"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-accent">
            <Sparkles className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium">Personalize seu perfil com uma foto</span>
            <span className="block text-sm text-muted">Opcional. A foto fica só no seu aparelho.</span>
          </span>
          <ChevronRight className="size-5 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-8">
          {/* Interesses */}
          <Card title="Interesses" description="Usamos para montar suas recomendações." id="interesses">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const Icon = CATEGORY_ICONS[c.id];
                const active = s.interests.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => s.toggleInterest(c.id)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors active:scale-95",
                      active ? "border-primary bg-primary/15 text-foreground" : "border-border-strong text-muted hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("size-4", active && "text-accent")} aria-hidden />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Favoritos */}
          <Card
            title="Eventos favoritos"
            description={s.favorites.length ? `${s.favorites.length} salvos nesta sessão` : "Nenhum evento salvo ainda"}
            action={
              <Link href="/favoritos" className="text-sm font-medium text-accent hover:text-white">
                Ver todos
              </Link>
            }
          >
            {favorites.length ? (
              <div className="-mx-2 space-y-1">
                {favorites.map((e) => (
                  <EventCard key={e.slug} event={e} variant="horizontal" />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Toque no coração de um evento para salvar aqui.</p>
            )}
          </Card>

          {/* Notificações */}
          <Card title="Preferências de notificações" icon={Bell}>
            <ToggleRow
              label="Resumo semanal"
              description="Os destaques da semana toda segunda."
              checked={s.notifications.weekly}
              onChange={(v) => s.setNotifications({ weekly: v })}
            />
            <ToggleRow
              label="Lembretes de favoritos"
              description="Um aviso no dia dos eventos que você salvou."
              checked={s.notifications.favorites}
              onChange={(v) => s.setNotifications({ favorites: v })}
            />
            <ToggleRow
              label="Eventos perto de mim"
              description="Sugestões com base na região escolhida."
              checked={s.notifications.nearby}
              onChange={(v) => s.setNotifications({ nearby: v })}
            />
          </Card>
        </div>

        <div className="space-y-8">
          {/* Privacidade */}
          <Card title="Configurações de privacidade" icon={Lock}>
            <ToggleRow
              label="Recomendações personalizadas"
              description="Usa seus interesses para ordenar a agenda."
              checked={s.privacy.personalized}
              onChange={(v) => s.setPrivacy({ personalized: v })}
            />
            <ToggleRow
              label="Mostrar distância nos eventos"
              description="Só funciona se você compartilhou uma região."
              checked={s.privacy.showDistance}
              onChange={(v) => s.setPrivacy({ showDistance: v })}
            />
            <p className="pt-1 text-xs leading-relaxed text-subtle">
              Nenhuma informação pessoal é gravada no aparelho ou enviada a servidores. Tudo fica na memória desta aba.{" "}
              <Link href="/privacidade" className="text-muted underline underline-offset-2 hover:text-foreground">
                Saiba mais
              </Link>
            </p>
          </Card>

          {/* Permissões */}
          <Card title="Gerenciamento de permissões" icon={ShieldCheck} id="permissoes">
            <PermissionRow
              icon={MapPin}
              label="Localização"
              session={s.location ? (s.location.origin === "real" ? "Posição real em uso" : "Posição simulada em uso") : "Não compartilhada"}
              browser={BROWSER_STATE_LABEL[geoState]}
              active={!!s.location}
              onClear={() => s.setLocation(null)}
              manageHref="/perto-de-voce"
            />
            <PermissionRow
              icon={Camera}
              label="Câmera"
              session={s.photo ? (s.photo.origin === "real" ? "Foto real no avatar" : "Imagem demonstrativa") : "Sem foto"}
              browser={BROWSER_STATE_LABEL[camState]}
              active={!!s.photo}
              onClear={() => s.setPhoto(null)}
              manageHref="/perfil/selfie"
            />
            <Link href="/privacidade#revogar" className="inline-flex items-center gap-1 pt-1 text-sm font-medium text-accent hover:text-white">
              Como revogar permissões no navegador <ChevronRight className="size-4" aria-hidden />
            </Link>
          </Card>

          {/* Treinamento */}
          <Link
            href="/treinamento"
            className="group flex items-center gap-4 rounded-2xl border border-primary/25 bg-primary/[0.06] p-4 transition-colors hover:bg-primary/10"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/20 text-accent">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 font-medium">
                Atividade de conscientização <Badge variant="primary">Treinamento</Badge>
              </span>
              <span className="block text-sm text-muted">Para participantes informados e autorizados.</span>
            </span>
            <ChevronRight className="size-5 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>

          <EndSessionButton />
        </div>
      </div>
    </div>
  );
}

function Card({
  title,
  description,
  icon: Icon,
  action,
  children,
  id,
}: {
  title: string;
  description?: string;
  icon?: typeof Bell;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  const headingId = useId();
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24 space-y-4 rounded-3xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {Icon && <Icon className="mt-0.5 size-5 text-accent" aria-hidden />}
          <div>
            <h2 id={headingId} className="font-semibold">
              {title}
            </h2>
            {description && <p className="text-sm text-muted">{description}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted">{description}</span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function PermissionRow({
  icon: Icon,
  label,
  session,
  browser,
  active,
  onClear,
  manageHref,
}: {
  icon: typeof MapPin;
  label: string;
  session: string;
  browser: string;
  active: boolean;
  onClear: () => void;
  manageHref: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-surface-2 p-3.5">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", active ? "bg-amber-500/15 text-amber-300" : "bg-surface-3 text-muted")}>
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted">Nesta sessão: {session}</p>
        <p className="text-xs text-subtle">{browser}</p>
      </div>
      {active ? (
        <Button size="sm" variant="secondary" onClick={onClear}>
          Remover
        </Button>
      ) : (
        <Button size="sm" variant="ghost" asChild>
          <Link href={manageHref}>Configurar</Link>
        </Button>
      )}
    </div>
  );
}
