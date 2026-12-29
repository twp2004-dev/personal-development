import Link from "next/link";
import { pageRange } from "@/lib/utils";

export type PageItem = number | "gap";

/**
 * 生成分页需要展示的页码：总页数不超过 7 时全部显示；页数较多时保留首尾与当前页相邻页码，
 * 中间用省略号折叠，避免页数增长后分页条无限变宽。
 */
export function buildPages(page: number, totalPages: number): PageItem[] {
  const total = Math.max(1, totalPages);
  const current = Math.min(Math.max(1, page), total);
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => pages.add(n));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => pages.add(n));
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const items: PageItem[] = [];
  let previous = 0;
  for (const n of sorted) {
    if (previous && n - previous > 1) items.push("gap");
    items.push(n);
    previous = n;
  }
  return items;
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={direction === "left" ? "M14.5 5 7.5 12l7 7" : "M9.5 5l7 7-7 7"} />
    </svg>
  );
}

type SitePagerProps = {
  page: number;
  total: number;
  pageSize: number;
  basePath: string;
  query?: Record<string, string | undefined>;
};

/**
 * 极简页码分页：只显示上一页箭头、页号和下一页箭头，当前页用短横线标记。
 * 每项都是真实链接或禁用态占位，不依赖前端脚本，也不带玻璃卡片背景。
 */
export function SitePager({ page, total, pageSize, basePath, query }: SitePagerProps) {
  if (total <= 0) return null;
  const range = pageRange(total, page, pageSize);
  const { page: currentPage, totalPages } = range;
  const hrefFor = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value) params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const search = params.toString();
    return search ? `${basePath}?${search}` : basePath;
  };
  return (
    <nav className="site-pager" aria-label="分页" data-page={currentPage} data-total-pages={totalPages}>
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} className="sp-btn" aria-label="上一页" rel="prev">
          <Chevron direction="left" />
        </Link>
      ) : (
        <span className="sp-btn is-disabled" aria-label="上一页" aria-disabled="true">
          <Chevron direction="left" />
        </span>
      )}
      <div className="sp-pages">
        {buildPages(currentPage, totalPages).map((item, index) =>
          item === "gap" ? (
            <span key={`gap-${index}`} className="sp-gap" aria-hidden="true">…</span>
          ) : item === currentPage ? (
            <span key={item} className="sp-num is-on" data-page={item} aria-current="page" aria-label={`第 ${item} 页`}>
              {item}
            </span>
          ) : (
            <Link key={item} href={hrefFor(item)} className="sp-num" data-page={item} aria-label={`第 ${item} 页`}>
              {item}
            </Link>
          ),
        )}
      </div>
      {currentPage < totalPages ? (
        <Link href={hrefFor(currentPage + 1)} className="sp-btn" aria-label="下一页" rel="next">
          <Chevron direction="right" />
        </Link>
      ) : (
        <span className="sp-btn is-disabled" aria-label="下一页" aria-disabled="true">
          <Chevron direction="right" />
        </span>
      )}
    </nav>
  );
}
