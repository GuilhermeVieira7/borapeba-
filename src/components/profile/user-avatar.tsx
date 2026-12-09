"use client";

/* eslint-disable @next/next/no-img-element -- a foto é uma data URL em memória, sem otimização possível */
import { useSession } from "@/providers/session-provider";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({ className, size = 36 }: { className?: string; size?: number }) {
  const { photo, displayName } = useSession();
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-violet-800 font-semibold text-white ring-2 ring-background",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {photo ? (
        <img src={photo.dataUrl} alt="" className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initials(displayName)}</span>
      )}
    </span>
  );
}
