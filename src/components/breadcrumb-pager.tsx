import Link from "next/link";
import { pageRange } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

type PageItem = number | "gap";

export function buildPages(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const wanted = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => wanted.add(n));
  if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => wanted.add(n));
  const sorted = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const items: PageItem[] = [];
  let prev = 0;
  for (const n of sorted) {
    if (prev && n - prev > 1) items.push("gap");
    items.push(n);
    prev = n;
  }
  return items;
}

/**
 * 面包屑分页（Breadcrumb & Pager）：
 * 上方面包屑可点层级返回上一级并回到第 1 页，中间显示「第 a - b 条 共 n 条」，下方真实链接页码。
 * 服务端已完成分页与范围计数，禁用脚本也完整可用；根布局末尾的 IIFE 负责点击时的即时反馈。
 */
export function BreadcrumbPager({
  crumbs,
  label,
  page,
  total,
  pageSize,
  basePath,
  query,
}: {
  crumbs: Crumb[];
  label: string;
  page: number;
  total: number;
  pageSize: number;
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  const range = pageRange(total, page, pageSize);
  const { totalPages } = range;
  const currentPage = range.page;
  const first = total === 0 ? 0 : range.skip + 1;
  const last = Math.min(total, range.skip + pageSize);
  const infoText = total === 0 ? "共 0 条" : `第 ${first} - ${last} 条 共 ${total} 条`;
  const hrefFor = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value) params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const items = buildPages(currentPage, totalPages);
  return (
    <div
      className="c-web-pagination"
      data-comp="web-pagination"
      data-total={total}
      data-per={pageSize}
      data-page={currentPage}
    >
      <nav aria-label="面包屑">
        <ol className="pg-bc">
          {crumbs.map((crumb, index) => {
            // 停留在后续页时，末级栏目（如「项目作品」）也作为链接，点击回到该栏目第 1 页。
            const isCurrent = index === crumbs.length - 1 && !(currentPage > 1 && crumb.href);
            return (
              <li key={`${crumb.label}-${index}`}>
                {index > 0 && (
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M4.5 2.5L8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {isCurrent || !crumb.href ? (
                  <span className={isCurrent ? "is-cur" : undefined} aria-current={isCurrent ? "location" : undefined}>
                    {crumb.label}
                  </span>
                ) : (
                  <Link href={crumb.href}>{crumb.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="pg-info">
        <b>{label}</b>
        <span aria-live="polite">{infoText}</span>
      </div>
      <nav className="pg-nav" aria-label="分页">
        {currentPage > 1 ? (
          <Link href={hrefFor(currentPage - 1)} className="pg-btn" data-d="-1" aria-label="上一页" rel="prev">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.8 4L6 8l3.8 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        ) : (
          <span className="pg-btn" data-d="-1" aria-label="上一页" aria-disabled="true">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.8 4L6 8l3.8 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        )}
        {items.map((item, index) =>
          item === "gap" ? (
            <span key={`gap-${index}`} className="pg-gap" aria-hidden="true">…</span>
          ) : item === currentPage ? (
            <span key={item} className="pg-num is-on" data-page={item} aria-current="page" aria-label={`第 ${item} 页`}>{item}</span>
          ) : (
            <Link key={item} href={hrefFor(item)} className="pg-num" data-page={item} aria-label={`第 ${item} 页`}>{item}</Link>
          ),
        )}
        {currentPage < totalPages ? (
          <Link href={hrefFor(currentPage + 1)} className="pg-btn" data-d="1" aria-label="下一页" rel="next">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.2 4L10 8l-3.8 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        ) : (
          <span className="pg-btn" data-d="1" aria-label="下一页" aria-disabled="true">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.2 4L10 8l-3.8 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        )}
      </nav>
    </div>
  );
}
