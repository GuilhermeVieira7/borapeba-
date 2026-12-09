import Link from "next/link";
import { NEWS } from "@/data/news";
import { SmartImage } from "@/components/events/smart-image";

export function NewsGrid() {
  return (
    <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 lg:grid lg:grid-cols-4 lg:px-0">
      {NEWS.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="group w-[min(78vw,18rem)] shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong lg:w-auto"
        >
          <div className="relative aspect-[16/10] overflow-hidden">
            <SmartImage src={item.image} alt="" fill sizes="(min-width:1024px) 25vw, 78vw" className="group-hover:scale-105" />
          </div>
          <div className="space-y-1.5 p-4">
            <span className="text-xs font-medium text-accent">{item.label}</span>
            <h3 className="line-clamp-2 font-semibold leading-snug tracking-tight">{item.title}</h3>
            <p className="line-clamp-2 text-sm text-muted">{item.excerpt}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
