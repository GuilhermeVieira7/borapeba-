import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-shimmer rounded-xl bg-[linear-gradient(90deg,var(--surface)_0%,var(--surface-3)_50%,var(--surface)_100%)] bg-[length:200%_100%]",
        className,
      )}
      {...props}
    />
  );
}
