"use client";

import Link from "next/link";
import { CATEGORIES } from "@/data/categories";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types";
import { CATEGORY_ICONS } from "./category-icon";

/** Grade de categorias navegáveis da página inicial. */
export function CategoryGrid() {
  return (
    <nav aria-label="Categorias" className="no-scrollbar flex gap-3 overflow-x-auto px-5 lg:grid lg:grid-cols-8 lg:px-0">
      {CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.id];
        return (
          <Link
            key={category.id}
            href={`/explorar?categoria=${category.id}`}
            className="group flex w-[4.75rem] shrink-0 flex-col items-center gap-2 text-center lg:w-auto"
          >
            <span className="grid size-16 place-items-center rounded-2xl border border-border bg-surface transition-[background-color,border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:bg-primary/10 group-active:scale-95">
              <Icon className="size-6 text-accent transition-colors group-hover:text-white" aria-hidden />
            </span>
            <span className="text-xs leading-tight font-medium text-muted transition-colors group-hover:text-foreground">
              {category.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Chips de filtro por categoria. */
export function CategoryChips({
  value,
  onChange,
  className,
}: {
  value: CategoryId | null;
  onChange: (id: CategoryId | null) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label="Filtrar por categoria" className={cn("no-scrollbar flex gap-2 overflow-x-auto px-5 lg:px-0", className)}>
      <Chip active={value === null} onClick={() => onChange(null)}>
        Tudo
      </Chip>
      {CATEGORIES.map((c) => {
        const Icon = CATEGORY_ICONS[c.id];
        return (
          <Chip key={c.id} active={value === c.id} onClick={() => onChange(value === c.id ? null : c.id)}>
            <Icon className="size-4" aria-hidden />
            {c.label}
          </Chip>
        );
      })}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color] duration-200 active:scale-95",
        active
          ? "border-primary bg-primary text-white"
          : "border-border-strong bg-transparent text-muted hover:border-subtle hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
