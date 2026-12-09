"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Trilho horizontal com scroll-snap, gesto nativo no celular
 * e setas de navegação no desktop.
 */
export function Rail({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className={cn("group/rail relative", className)}>
      <div
        ref={ref}
        onScroll={update}
        role="list"
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-1 lg:scroll-px-0 lg:px-0"
      >
        {children}
      </div>
      <RailButton side="left" hidden={edges.start} onClick={() => scroll(-1)} />
      <RailButton side="right" hidden={edges.end} onClick={() => scroll(1)} />
    </div>
  );
}

function RailButton({ side, hidden, onClick }: { side: "left" | "right"; hidden: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      className={cn(
        "absolute top-[38%] z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-border-strong bg-surface/90 text-foreground shadow-xl backdrop-blur transition-opacity duration-200 hover:bg-surface-3 lg:grid",
        side === "left" ? "-left-5" : "-right-5",
        hidden ? "pointer-events-none opacity-0" : "opacity-0 group-hover/rail:opacity-100",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
