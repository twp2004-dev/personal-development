import type { Metadata } from "next";
import Link from "next/link";
import { PenLine, Search, X } from "lucide-react";
import { prisma } from "@/lib/db";
import { PostRow } from "@/components/post-row";
import { BreadcrumbPager } from "@/components/breadcrumb-pager";
import { EmptyState } from "@/components/ui/feedback";
import { firstParam, pageRange, parsePage } from "@/lib/utils";

const PAGE_SIZE = 10;

const postInclude = {
  category: { select: { name: true, slug: true } },
  tags: { include: { tag: { select: { name: true, slug: true } } } },
  author: { select: { name: true, image: true } },
  _count: { select: { comments: { where: { status: "APPROVED" as const } }, likes: true } },
} as const;

export const metadata: Metadata = {
  title: "文章",
  description: "所有已发布的文章：工程实践、独立开发与生活随笔。",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const requestedPage = parsePage(firstParam(sp.page));
  const categorySlug = firstParam(sp.category)?.trim().slice(0, 80) || undefined;
  const tagSlug = firstParam(sp.tag)?.trim().slice(0, 80) || undefined;

  const where = {
    status: "PUBLISHED" as const,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(tagSlug ? { tags: { some: { tag: { slug: tagSlug } } } } : {}),
  };

  const [{ total, page, skip }, activeCategory, activeTag] = await Promise.all([
    prisma.post.count({ where }).then((count) => pageRange(count, requestedPage, PAGE_SIZE)),
    categorySlug ? prisma.category.findUnique({ where: { slug: categorySlug }, select: { name: true, slug: true } }) : null,
    tagSlug ? prisma.tag.findUnique({ where: { slug: tagSlug }, select: { name: true, slug: true } }) : null,
  ]);

  const [posts, categories, tags] = await Promise.all([
    prisma.post.findMany({ where, orderBy: { publishedAt: "desc" }, skip, take: PAGE_SIZE, include: postInclude }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: { where: { status: "PUBLISHED" } } } } },
    }),
    prisma.tag.findMany({
      orderBy: { posts: { _count: "desc" } },
      include: { _count: { select: { posts: { where: { post: { status: "PUBLISHED" } } } } } },
    }),
  ]);

  const liveCategories = categories.filter((c) => c._count.posts > 0);
  const liveTags = tags.filter((t) => t._count.posts > 0);
  const hasFilter = Boolean(categorySlug || tagSlug);
  const filterQuery = { category: categorySlug, tag: tagSlug };

  return (
    <div className="wrap py-12 sm:py-16">
      <header className="grid gap-8 border-b border-line pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">Writing · 文章</p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl">
            所有文章
          </h1>
          <p className="mt-4 text-[0.98rem] leading-8 text-ink-soft">
            关于工程实践、独立开发与日常生活的长期记录。共 <span className="font-semibold text-ink">{total}</span> 篇，慢慢读。
          </p>
        </div>
        <Link
          href="/search"
          className="glass-btn inline-flex h-11 w-full items-center gap-2.5 rounded-full bg-paper-raised/60 px-5 text-sm text-ink-faint shadow-[0_10px_28px_-24px_rgba(27,76,134,0.5)] transition-colors hover:border-accent/50 hover:text-accent sm:w-72"
        >
          <Search className="h-4 w-4" /> 搜索文章…
        </Link>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
        <div className="min-w-0">
          {hasFilter && (
            <div className="mb-7 flex flex-wrap items-center gap-2.5 text-sm">
              <span className="text-ink-faint">当前筛选</span>
              {categorySlug && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/15 bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
                  分类：{activeCategory?.name ?? categorySlug}
                  <Link href={tagSlug ? `/blog?tag=${tagSlug}` : "/blog"} aria-label="移除分类筛选" className="rounded-full p-0.5 hover:bg-accent/15"><X className="h-3 w-3" /></Link>
                </span>
              )}
              {tagSlug && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
                  #{activeTag?.name ?? tagSlug}
                  <Link href={categorySlug ? `/blog?category=${categorySlug}` : "/blog"} aria-label="移除标签筛选" className="rounded-full p-0.5 hover:bg-accent/15"><X className="h-3 w-3" /></Link>
                </span>
              )}
              <Link href="/blog" className="ml-1 text-xs text-ink-faint underline underline-offset-4 hover:text-accent">清除全部</Link>
            </div>
          )}

          {posts.length > 0 ? (
            <>
              <div className="flex flex-col gap-4">
                {posts.map((post, index) => (
                  <PostRow key={post.id} post={post} index={index} priority={index < 2} />
                ))}
              </div>
              <div className="mt-8">
                <BreadcrumbPager
                  crumbs={[{ label: "首页", href: "/" }, { label: "文章列表", href: "/blog" }, { label: activeCategory?.name ?? (activeTag ? `#${activeTag.name}` : "全部文章") }]}
                  label={activeCategory?.name ?? (activeTag ? `#${activeTag.name}` : "全部文章")}
                  page={page}
                  total={total}
                  pageSize={PAGE_SIZE}
                  basePath="/blog"
                  query={filterQuery}
                />
              </div>
            </>
          ) : (
            <EmptyState
              icon={<PenLine className="h-5 w-5" />}
              title={hasFilter ? "这个筛选条件下还没有文章" : "还没有发布文章"}
              description={hasFilter ? "换一个分类或标签看看，或者清除筛选浏览全部文章。" : "第一篇文章正在路上。可以先去看看项目作品。"}
              action={
                hasFilter ? (
                  <Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm hover:bg-accent-hover">查看全部文章</Link>
                ) : (
                  <Link href="/projects" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm hover:bg-accent-hover">浏览项目</Link>
                )
              }
            />
          )}
        </div>

        <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="sidebar-categories">
            <h2 id="sidebar-categories" className="rule-label">分类</h2>
            {liveCategories.length > 0 ? (
              <ul className="mt-4 space-y-1">
                <li>
                  <Link href={tagSlug ? `/blog?tag=${tagSlug}` : "/blog"} className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${!categorySlug ? "bg-accent-soft font-semibold text-accent" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent"}`}>
                    <span>全部文章</span>
                    <span className={`text-xs tabular-nums ${!categorySlug ? "text-accent/70" : "text-ink-faint"}`}>{categories.reduce((s, c) => s + c._count.posts, 0)}</span>
                  </Link>
                </li>
                {liveCategories.map((category) => {
                  const active = category.slug === categorySlug;
                  const href = `/blog?category=${category.slug}${tagSlug ? `&tag=${tagSlug}` : ""}`;
                  return (
                    <li key={category.id}>
                      <Link href={href} aria-current={active ? "true" : undefined} className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${active ? "bg-accent-soft font-semibold text-accent" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent"}`}>
                        <span>{category.name}</span>
                        <span className={`text-xs tabular-nums ${active ? "text-accent/70" : "text-ink-faint"}`}>{category._count.posts}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-ink-faint">暂无分类</p>
            )}
          </section>

          <section aria-labelledby="sidebar-tags">
            <h2 id="sidebar-tags" className="rule-label">标签</h2>
            {liveTags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {liveTags.map((tag) => {
                  const active = tag.slug === tagSlug;
                  const href = `/blog?${categorySlug ? `category=${categorySlug}&` : ""}tag=${tag.slug}`;
                  return (
                    <Link key={tag.id} href={href} aria-current={active ? "true" : undefined} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${active ? "border-accent/20 bg-accent-soft font-semibold text-accent" : "border-line bg-paper-raised text-ink-soft hover:border-accent/40 hover:bg-accent-soft/50 hover:text-accent"}`}>
                      #{tag.name}
                      <span className={`tabular-nums ${active ? "text-accent/70" : "text-ink-faint"}`}>{tag._count.posts}</span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-sm text-ink-faint">暂无标签</p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-paper-raised p-5">
            <p className="eyebrow">About this blog</p>
            <p className="mt-3 font-serif text-lg font-semibold leading-snug text-ink">写代码，也写生活。</p>
            <p className="mt-2 text-sm leading-7 text-ink-soft">这里记录一个独立开发者的思考、折腾与作品。感谢你花时间阅读。</p>
            <Link href="/about" className="link-underline mt-4 inline-block text-sm font-semibold text-accent">关于站长 →</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}