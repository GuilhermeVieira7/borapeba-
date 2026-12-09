import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}

/** Bloco padrão de seção com título, subtítulo e link "Ver tudo". */
export function Section({ title, subtitle, href, linkLabel = "Ver tudo", children, className, id }: SectionProps) {
  const headingId = id ? `${id}-titulo` : undefined;
  return (
    <section className={cn("space-y-4", className)} aria-labelledby={headingId} id={id}>
      <div className="flex items-end justify-between gap-4 px-5 lg:px-0">
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-semibold tracking-tight sm:text-xl">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
        </div>
        {href && (
          <Link
            href={href}
            className="group inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-accent transition-colors hover:text-white"
          >
            {linkLabel}
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
