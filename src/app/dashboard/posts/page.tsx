import type { Metadata } from "next";
import Link from "next/link";
import { Archive, Edit3, ExternalLink, FileText, Plus, Search, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { deletePostAction, updatePostStatusAction } from "@/app/actions/posts";
import { Pagination } from "@/components/pagination";
import { EmptyState, FormAlert } from "@/components/ui/feedback";
import { ConfirmSubmitButton } from "@/components/dashboard/confirm-submit-button";
import { buttonClasses } from "@/components/ui/button";
import { cn, firstParam, formatDateTime, pageRange, parsePage, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "文章管理" };

const PAGE_SIZE = 12;
const STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"] as const;
const STATUS_TEXT: Record<string, string> = { PUBLISHED: "已发布", DRAFT: "草稿", ARCHIVED: "已归档" };
const STATUS_STYLE: Record<string, string> = {
  PUBLISHED: "bg-forest/10 text-forest",
  DRAFT: "bg-paper-deep text-ink-soft",
  ARCHIVED: "bg-[#9f2d20]/10 text-[#9f2d20] dark:text-[#f09a84]",
};

export default async function DashboardPostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = (firstParam(sp.q) ?? "").trim().slice(0, 80);
  const statusParam = firstParam(sp.status) ?? "";
  const status = (STATUSES as readonly string[]).includes(statusParam) ? (statusParam as (typeof STATUSES)[number]) : "";
  const deleted = firstParam(sp.deleted);

  const where = {
    ...(status ? { status } : {}),
    ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
  };
  const count = await prisma.post.count({ where });
  const range = pageRange(count, parsePage(firstParam(sp.page)), PAGE_SIZE);
  const posts = await prisma.post.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    skip: range.skip,
    take: PAGE_SIZE,
    select: {
      id: true, title: true, slug: true, status: true, featured: true, publishedAt: true, updatedAt: true,
      category: { select: { name: true } },
      _count: { select: { comments: true, likes: true, bookmarks: true } },
    },
  });

  const params = { q: q || undefined, status: status || undefined };
  const tabHref = (target: string) => {
    const search = new URLSearchParams();
    if (target) search.set("status", target);
    if (q) search.set("q", q);
    const qs = search.toString();
    return qs ? `/dashboard/posts?${qs}` : "/dashboard/posts";
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Posts · 文章</p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">文章管理</h1>
          <p className="mt-2 text-sm text-ink-soft">共 {count} 篇文章。支持草稿、发布、归档与删除。</p>
        </div>
        <Link href="/dashboard/posts/new" className={buttonClasses({ size: "sm" })}>
          <Plus className="h-4 w-4" /> 写新文章
        </Link>
      </header>

      {deleted && <FormAlert type="success">文章《{deleted}》已永久删除。</FormAlert>}

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-paper-raised p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="按状态筛选">
          {[{ value: "", label: "全部" }, ...STATUSES.map((value) => ({ value, label: STATUS_TEXT[value] }))].map((tab) => (
            <Link
              key={tab.value || "all"}
              href={tabHref(tab.value)}
              className={cn("rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors", status === tab.value ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent")}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <form method="get" action="/dashboard/posts" className="flex items-center gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="post-search" className="sr-only">搜索文章标题</label>
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
            <input id="post-search" name="q" defaultValue={q} placeholder="搜索标题…" maxLength={80} className="field-input !py-2 !pl-8 !text-sm" />
          </div>
          <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>搜索</button>
        </form>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={q || status ? "没有符合条件的文章" : "还没有文章"}
          description={q || status ? "换个关键词或状态筛选试试。" : "写下第一篇文章，把想法留在这里。"}
          action={<Link href="/dashboard/posts/new" className={buttonClasses({ size: "sm" })}><Plus className="h-4 w-4" /> 写新文章</Link>}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-paper-raised">
          <div className="hidden grid-cols-[minmax(0,1fr)_86px_96px_180px] gap-3 border-b border-line bg-paper-deep/50 px-4 py-2.5 text-[0.7rem] font-semibold tracking-[0.08em] text-ink-faint lg:grid">
            <span>文章</span><span>状态</span><span>数据</span><span className="text-right">操作</span>
          </div>
          <ul className="divide-y divide-line/80">
            {posts.map((post) => (
              <li key={post.id} className="grid gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_86px_96px_180px] lg:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/posts/${post.id}/edit`} className="truncate font-medium text-ink transition-colors hover:text-accent">{post.title}</Link>
                    {post.featured && <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[0.64rem] font-semibold text-accent">精选</span>}
                  </div>
                  <p className="mt-1 text-[0.72rem] leading-5 text-ink-faint">
                    {post.category?.name ?? "未分类"} · 更新于 {formatDateTime(post.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${STATUS_STYLE[post.status]}`}>{STATUS_TEXT[post.status]}</span>
                </div>
                <div className="text-[0.72rem] leading-5 text-ink-faint">
                  <span className="block">评论 {post._count.comments}</span>
                  <span className="block">赞 {post._count.likes} · 藏 {post._count.bookmarks}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                  <Link href={`/dashboard/posts/${post.id}/edit`} className={buttonClasses({ variant: "outline", size: "sm", className: "!h-8 !px-2.5 !text-xs" })} title="编辑">
                    <Edit3 className="h-3.5 w-3.5" /> 编辑
                  </Link>
                  {post.status === "PUBLISHED" && (
                    <Link href={`/blog/${post.slug}`} target="_blank" className={buttonClasses({ variant: "ghost", size: "sm", className: "!h-8 !px-2.5 !text-xs" })} title="查看文章">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <form action={updatePostStatusAction} className="inline-flex">
                    <input type="hidden" name="id" value={post.id} />
                    <input type="hidden" name="status" value={post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                    <ConfirmSubmitButton
                      size="sm"
                      variant="ghost"
                      className="!h-8 !px-2.5 !text-xs"
                      confirmMessage={post.status === "PUBLISHED" ? `确定将《${truncate(post.title, 30)}》撤回为草稿吗？前台将不再显示。` : `确定发布《${truncate(post.title, 30)}》吗？发布后所有访客可见。`}
                      pendingText="…"
                    >
                      {post.status === "PUBLISHED" ? "撤回" : "发布"}
                    </ConfirmSubmitButton>
                  </form>
                  {post.status !== "ARCHIVED" && (
                    <form action={updatePostStatusAction} className="inline-flex">
                      <input type="hidden" name="id" value={post.id} />
                      <input type="hidden" name="status" value="ARCHIVED" />
                      <ConfirmSubmitButton size="sm" variant="ghost" className="!h-8 !px-2.5 !text-xs" confirmMessage={`确定归档《${truncate(post.title, 30)}》吗？归档后前台不可见。`} pendingText="…" title="归档">
                        <Archive className="h-3.5 w-3.5" />
                      </ConfirmSubmitButton>
                    </form>
                  )}
                  <form action={deletePostAction} className="inline-flex">
                    <input type="hidden" name="id" value={post.id} />
                    <ConfirmSubmitButton
                      size="sm"
                      variant="ghost"
                      className="!h-8 !px-2.5 !text-xs text-[#9f2d20] hover:bg-[#9f2d20]/10 hover:text-[#9f2d20] dark:text-[#f09a84]"
                      confirmMessage={`确定永久删除《${truncate(post.title, 30)}》吗？其评论、点赞与收藏记录也会一并删除，且无法恢复。`}
                      pendingText="删除中…"
                      title="删除文章"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Pagination page={range.page} totalPages={range.totalPages} total={range.total} basePath="/dashboard/posts" query={params} />
    </div>
  );
}