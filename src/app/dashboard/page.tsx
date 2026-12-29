import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Clock3, FileText, Folder, Heart, MessageSquare, ShieldAlert, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "概览" };

export default async function DashboardOverviewPage() {
  const [
    publishedPosts, draftPosts, publishedProjects, pendingComments, pendingReports,
    userCount, likeCount, bookmarkCount,
    recentPosts, recentComments, recentUsers,
  ] = await Promise.all([
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.post.count({ where: { status: "DRAFT" } }),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.comment.count({ where: { status: "PENDING" } }),
    prisma.commentReport.count({ where: { status: "PENDING" } }),
    prisma.user.count(),
    prisma.like.count(),
    prisma.bookmark.count(),
    prisma.post.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, slug: true, status: true, updatedAt: true } }),
    prisma.comment.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { id: true, content: true, createdAt: true, author: { select: { name: true } }, post: { select: { title: true, slug: true } } },
    }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
  ]);

  const stats = [
    { label: "已发布文章", value: publishedPosts, hint: `${draftPosts} 篇草稿`, href: "/dashboard/posts", icon: FileText },
    { label: "公开项目", value: publishedProjects, hint: "作品集展示中", href: "/dashboard/projects", icon: Folder },
    { label: "注册用户", value: userCount, hint: `${likeCount} 次点赞`, href: "/dashboard/users", icon: Users },
    { label: "待审核评论", value: pendingComments, hint: pendingReports > 0 ? `${pendingReports} 条待处理举报` : "暂无待处理举报", href: "/dashboard/comments", icon: MessageSquare },
  ];

  const statusText: Record<string, string> = { DRAFT: "草稿", PUBLISHED: "已发布", ARCHIVED: "已归档" };
  const statusStyle: Record<string, string> = {
    DRAFT: "bg-paper-deep text-ink-soft",
    PUBLISHED: "bg-forest/10 text-forest",
    ARCHIVED: "bg-[#9f2d20]/10 text-[#9f2d20] dark:text-[#f09a84]",
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Dashboard · 管理后台</p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">写作与运营概览</h1>
          <p className="mt-2 text-sm leading-7 text-ink-soft">看看站点最近的动态，然后继续写下一篇文章。</p>
        </div>
        <Link href="/dashboard/posts/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover">
          <FileText className="h-4 w-4" /> 写新文章
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="group rounded-xl border border-line bg-paper-raised p-5 transition-colors hover:border-accent/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-[0.08em] text-ink-faint">{stat.label}</span>
                <Icon className="h-4 w-4 text-ink-faint transition-colors group-hover:text-accent" />
              </div>
              <p className="mt-3 font-serif text-4xl font-bold leading-none text-ink">{stat.value}</p>
              <p className="mt-2.5 text-xs text-ink-faint">{stat.hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-line bg-paper-raised px-4 py-3.5">
          <Heart className="h-4 w-4 text-accent" />
          <span className="text-sm text-ink-soft">全站点赞 <span className="font-semibold text-ink">{likeCount}</span></span>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-line bg-paper-raised px-4 py-3.5">
          <Bookmark className="h-4 w-4 text-accent" />
          <span className="text-sm text-ink-soft">文章收藏 <span className="font-semibold text-ink">{bookmarkCount}</span></span>
        </div>
        <Link href="/dashboard/comments?tab=reports" className="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-paper-raised px-4 py-3.5 transition-colors hover:border-accent/40 hover:bg-accent-soft/30">
          <ShieldAlert className="h-4 w-4 shrink-0 text-accent" />
          <span className="text-sm text-ink-soft">待处理举报 <span className="font-semibold text-ink">{pendingReports}</span></span>
          <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-accent">
            {pendingReports > 0 ? "去处理" : "查看"} <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-line bg-paper-raised">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-lg font-semibold text-ink">最近更新的文章</h2>
            <Link href="/dashboard/posts" className="text-xs font-semibold text-accent hover:underline">全部文章</Link>
          </div>
          {recentPosts.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-faint">还没有文章，去写第一篇吧。</p>
          ) : (
            <ul className="divide-y divide-line/80">
              {recentPosts.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <Link href={`/dashboard/posts/${post.id}/edit`} className="block truncate text-sm font-medium text-ink hover:text-accent">{post.title}</Link>
                    <p className="mt-0.5 text-[0.72rem] text-ink-faint">{formatDateTime(post.updatedAt)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${statusStyle[post.status]}`}>{statusText[post.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-line bg-paper-raised">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-lg font-semibold text-ink">待审核评论</h2>
            <Link href="/dashboard/comments" className="text-xs font-semibold text-accent hover:underline">去审核</Link>
          </div>
          {recentComments.length === 0 ? (
            <p className="flex items-center gap-2 px-5 py-8 text-sm text-ink-faint"><Clock3 className="h-4 w-4" /> 暂无待审核评论。</p>
          ) : (
            <ul className="divide-y divide-line/80">
              {recentComments.map((comment) => (
                <li key={comment.id} className="px-5 py-3.5">
                  <p className="text-sm leading-6 text-ink-soft">{truncate(comment.content, 70)}</p>
                  <p className="mt-1 text-[0.72rem] text-ink-faint">{comment.author.name} · 《{truncate(comment.post.title, 24)}》</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-line bg-paper-raised">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-serif text-lg font-semibold text-ink">新加入的读者</h2>
          <Link href="/dashboard/users" className="text-xs font-semibold text-accent hover:underline">用户管理</Link>
        </div>
        <ul className="divide-y divide-line/80">
          {recentUsers.map((person) => (
            <li key={person.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div>
                <p className="text-sm font-medium text-ink">{person.name} <span className="ml-1.5 rounded-full bg-paper-deep px-2 py-0.5 text-[0.66rem] font-semibold text-ink-soft">{person.role === "ADMIN" ? "管理员" : "读者"}</span></p>
                <p className="mt-0.5 break-all text-[0.74rem] text-ink-faint">{person.email}</p>
              </div>
              <time className="text-[0.72rem] text-ink-faint" dateTime={person.createdAt.toISOString()}>{formatDateTime(person.createdAt)}</time>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}