import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium leading-none [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "bg-surface-3 text-foreground",
        primary: "bg-primary/15 text-accent",
        success: "bg-success/15 text-green-400",
        warning: "bg-warning/15 text-amber-300",
        outline: "border border-border-strong text-muted",
        overlay: "bg-black/55 text-white backdrop-blur-md",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/** Selo padronizado que diferencia dados reais de simulados. */
export function OriginBadge({ origin, className }: { origin: "real" | "simulado" | "navegador"; className?: string }) {
  if (origin === "real")
    return (
      <Badge variant="warning" className={className}>
        <span className="size-1.5 rounded-full bg-amber-300" aria-hidden /> Dado real
      </Badge>
    );
  if (origin === "navegador")
    return (
      <Badge variant="outline" className={className}>
        <span className="size-1.5 rounded-full bg-muted" aria-hidden /> Lido sem permissão
      </Badge>
    );
  return (
    <Badge variant="primary" className={className}>
      <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Simulado
    </Badge>
  );
}
