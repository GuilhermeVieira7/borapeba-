import { cn } from "@/lib/utils";

/** Símbolo Bora Peba: um "b" cujo bojo é um marcador de lugar. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-8", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id="bp-mark" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="0.55" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#bp-mark)" />
      <rect x="8.5" y="6.5" width="4" height="19" rx="2" fill="#fff" />
      <circle cx="17.75" cy="19.25" r="5.25" fill="none" stroke="#fff" strokeWidth="4" />
      <circle cx="17.75" cy="19.25" r="1.25" fill="#fff" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className="size-8" />
      {!compact && (
        <span className="text-[1.15rem] font-semibold tracking-[-0.03em]">
          bora<span className="text-accent">peba</span>
        </span>
      )}
      <span className="sr-only">Bora Peba</span>
    </span>
  );
}
