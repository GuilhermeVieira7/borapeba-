"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types";
import { CATEGORY_ICONS, CATEGORY_TINT } from "./category-icon";

/**
 * Imagem com carregamento progressivo e fallback elegante:
 * se a foto falhar (offline, por exemplo), exibe um fundo da categoria.
 */
export function SmartImage({
  category,
  className,
  alt,
  ...props
}: ImageProps & { category?: CategoryId }) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const Icon = category ? CATEGORY_ICONS[category] : null;

  return (
    <>
      {state !== "ok" && (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 bg-gradient-to-br",
            category ? CATEGORY_TINT[category] : "from-surface-3 to-surface",
            state === "loading" && "animate-pulse",
          )}
        >
          {state === "error" && Icon && (
            <Icon className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-white/50" />
          )}
        </div>
      )}
      {state !== "error" && (
        <Image
          alt={alt}
          {...props}
          onLoad={() => setState("ok")}
          onError={() => setState("error")}
          className={cn(
            "object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]",
            state === "ok" ? "opacity-100" : "opacity-0",
            className,
          )}
        />
      )}
    </>
  );
}
