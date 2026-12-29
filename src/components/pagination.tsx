import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  total,
  basePath,
  query,
}: {
  page: number;
  totalPages: number;
  total: number;
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) {
    return total > 0 ? <p className="text-center text-xs tracking-[0.12em] text-ink-faint">共 {total} 条</p> : null;
  }
  const hrefFor = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value) params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const pages: (number | "…")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6" aria-label="分页">
      <p className="text-xs tracking-[0.1em] text-ink-faint">
        第 {page} / {totalPages} 页 · 共 {total} 条
      </p>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} aria-label="上一页" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-accent/50 hover:text-accent">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span aria-hidden="true" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line/50 text-ink-faint/40">
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}
        {pages.map((item, index) =>
          item === "…" ? (
            <span key={`dots-${index}`} className="px-1 text-ink-faint">…</span>
          ) : (
            <Link
              key={item}
              href={hrefFor(item)}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors",
                item === page ? "bg-accent text-accent-ink shadow-sm" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent",
              )}
            >
              {item}
            </Link>
          ),
        )}
        {page < totalPages ? (
          <Link href={hrefFor(page + 1)} aria-label="下一页" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-accent/50 hover:text-accent">
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span aria-hidden="true" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line/50 text-ink-faint/40">
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}