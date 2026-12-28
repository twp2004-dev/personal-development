import { ListTree } from "lucide-react";
import type { TocHeading } from "@/lib/toc";

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return null;
  return (
    <nav aria-label="文章目录" className="mt-10 rounded-2xl border border-line bg-paper-raised p-5 sm:p-6">
      <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink-faint">
        <ListTree className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        本文目录
      </p>
      <ol className="mt-3.5 space-y-2">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level === 3 ? "pl-4 text-[0.82rem]" : "text-sm"}>
            <a href={`#${heading.id}`} className="block leading-6 text-ink-soft transition-colors hover:text-accent">
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
