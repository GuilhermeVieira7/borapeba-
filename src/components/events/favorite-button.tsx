"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useSession } from "@/providers/session-provider";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  slug,
  title,
  className,
  variant = "overlay",
}: {
  slug: string;
  title: string;
  className?: string;
  variant?: "overlay" | "plain";
}) {
  const { isFavorite, toggleFavorite } = useSession();
  const active = isFavorite(slug);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remover ${title} dos favoritos` : `Salvar ${title} nos favoritos`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(slug);
        if (!active && "vibrate" in navigator) navigator.vibrate?.(8);
      }}
      className={cn(
        "relative grid size-10 place-items-center rounded-full transition-[background-color,transform] duration-200 active:scale-90",
        variant === "overlay"
          ? "bg-black/45 text-white backdrop-blur-md hover:bg-black/60"
          : "bg-surface-3 text-foreground hover:bg-border-strong",
        className,
      )}
    >
      <motion.span
        key={active ? "on" : "off"}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        className="grid place-items-center"
      >
        <Heart className={cn("size-[18px]", active && "fill-primary text-primary")} aria-hidden />
      </motion.span>
      <AnimatePresence>
        {active && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-primary"
            initial={{ scale: 0.7, opacity: 0.9 }}
            animate={{ scale: 1.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </button>
  );
}
