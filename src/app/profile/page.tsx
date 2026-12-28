import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bookmark, CalendarDays, Heart, KeyRound, MessageCircle, Settings2, ShieldCheck, UserRound } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-guard";
import { cn, formatDate, formatDateTime, initials } from "@/lib/utils";
import { PasswordForm, ProfileInfoForm } from "@/components/auth-forms";
import { FormAlert, EmptyState } from "@/components/ui/feedback";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = {
  title: "个人中心",
  robots: { index: false, follow: false },
};

const TABS = [
  { key: "bookmarks", label: "我的收藏", icon: Bookmark },
  { key: "likes", label: "我的喜欢", icon: Heart },
  { key: "comments", label: "我的评论", icon: MessageCircle },
] as const;

const COMMENT_STATUS_LABEL: Record<string, string> = { PENDING: "待审核", APPROVED: "已公开", HIDDEN: "已隐藏" };
const COMMENT_STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-[#b8860b]/12 text-[#8a6508] dark:text-[#e3bd62]",
  APPROVED: "bg-forest/10 text-forest",
  HIDDEN: "bg-ink/8 text-ink-faint",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProfilePage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) notFound(); // layout guard redirects; this is a safety net
  const sp = await searchParams;
  const welcome = firstParam(sp.welcome) === "1";
  const requested = firstParam(sp.tab);
  const tab = requested === "likes" || requested === "comments" ? requested : "bookmarks";

  const [bookmarkCount, likeCount, commentCount, bookmarks, likes, comments] = await Promise.all([
    prisma.bookmark.count({ where: { userId: user.id } }),
    prisma.like.count({ where: { userId: user.id, targetType: "POST" } }),
    prisma.comment.count({ where: { authorId: user.id } }),
    tab === "bookmarks"
      ? prisma.bookmark.findMany({
          where: { userId: user.id, post: { status: "PUBLISHED" } },
          orderBy: { createdAt: "desc" },
          take: 30,
          include: { post: { select: { title: true, slug: true, excerpt: true, readingTime: true, publishedAt: true, category: { select: { name: true, slug: true } } } } },
        })
      : Promise.resolve([]),
    tab === "likes"
      ? prisma.like.findMany({
          where: { userId: user.id, targetType: "POST", post: { status: "PUBLISHED" } },
          orderBy: { createdAt: "desc" },
          take: 30,
          include: { post: { select: { title: true, slug: true, excerpt: true, readingTime: true, publishedAt: true, category: { select: { name: true, slug: true } } } } },
        })
      : Promise.resolve([]),
    tab === "comments"
      ? prisma.comment.findMany({
          where: { authorId: user.id },
          orderBy: { createdAt: "desc" },
          take: 30,
          include: { post: { select: { title: true, slug: true, status: true } } },
        })
      : Promise.resolve([]),
  ]);

  const stats = [
    { tab: "bookmarks", label: "收藏", value: bookmarkCount, icon: Bookmark },
    { tab: "likes", label: "喜欢", value: likeCount, icon: Heart },
    { tab: "comments", label: "评论", value: commentCount, icon: MessageCircle },
  ];

  return (
    <div className="wrap py-10 sm:py-14">
      {welcome && (
        <div className="mb-6">
          <FormAlert type="success">欢迎加入！账号已创建并自动登录。完善一下简介，然后去读读文章吧。</FormAlert>
        </div>
      )}

      <header className="relative overflow-hidden rounded-3xl border border-line bg-paper-raised">
        <div className="h-24 bg-ink sm:h-28">
          <div aria-hidden="true" className="flex h-full items-center justify-end gap-6 overflow-hidden px-10 font-serif text-7xl font-black text-paper/[0.06] sm:text-8xl">
            <span>读</span><span>写</span><span>想</span>
          </div>
        </div>
        <div className="px-5 pb-7 sm:px-8">
          <div className="-mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-paper-raised bg-accent font-serif text-3xl font-bold text-accent-ink shadow-sm">
                {initials(user.name)}
              </span>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">{user.name}</h1>
                  {user.role === "ADMIN" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.68rem] font-semibold text-accent"><ShieldCheck className="h-3 w-3" /> 站长</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-ink-faint">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pb-1">
              {user.role === "ADMIN" && (
                <Link href="/dashboard" className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-paper transition-opacity hover:opacity-90"><Settings2 className="h-4 w-4" /> 进入后台</Link>
              )}
              <Link href="/blog" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-ink">去读文章</Link>
            </div>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-soft">{user.bio || "这个人很安静，还没有写个人简介。"}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-faint"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(user.createdAt, "long")} 加入</p>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5 sm:max-w-md">
            {stats.map(({ tab: key, label, value, icon: Icon }) => (
              <Link key={key} href={`/profile?tab=${key}`} className={cn("rounded-xl border px-4 py-3 transition-colors", tab === key ? "border-ink bg-ink text-paper" : "border-line bg-paper hover:border-ink/40")}>
                <span className={cn("flex items-center gap-1.5 text-xs", tab === key ? "text-paper/65" : "text-ink-faint")}><Icon className="h-3.5 w-3.5" /> {label}</span>
                <span className="mt-1 block font-serif text-2xl font-bold">{value}</span>
              </Link>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="activity-title" className="min-w-0 rounded-2xl border border-line bg-paper-raised p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <h2 id="activity-title" className="font-serif text-xl font-bold tracking-tight text-ink">
              {tab === "bookmarks" ? "我收藏的文章" : tab === "likes" ? "我喜欢的文章" : "我的评论记录"}
            </h2>
            <span className="text-xs text-ink-faint">仅显示最近 30 条</span>
          </div>
          <div className="mt-3 flex gap-1.5">
            {TABS.map(({ key, label, icon: Icon }) => (
              <Link key={key} href={`/profile?tab=${key}`} aria-current={tab === key ? "page" : undefined} className={cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors", tab === key ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-ink/5")}>
                <Icon className="h-3.5 w-3.5" /> {label}
              </Link>
            ))}
          </div>

          {tab === "bookmarks" && (
            bookmarks.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {bookmarks.map(({ id, createdAt, post }) => (
                  <li key={id} className="group rounded-xl border border-line bg-paper p-4 transition-colors hover:border-accent/40 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs tracking-[0.04em] text-ink-faint">
                          {post.category?.name ?? "未分类"} · {post.publishedAt ? formatDate(post.publishedAt, "short") : ""} · {post.readingTime} 分钟阅读
                        </p>
                        <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug text-ink">
                          <Link href={`/blog/${post.slug}`} className="transition-colors group-hover:text-accent">{post.title}</Link>
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-7 text-ink-soft">{post.excerpt}</p>
                      </div>
                      <span className="hidden shrink-0 rounded-full bg-accent-soft p-2 text-accent sm:inline-flex"><Bookmark className="h-4 w-4 fill-current" /></span>
                    </div>
                    <div className="mt-3.5 flex items-center justify-between text-xs text-ink-faint">
                      <span>收藏于 {formatDate(createdAt, "short")}</span>
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-ink transition-colors hover:text-accent">继续阅读 →</Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState className="mt-6 py-12" icon={<Bookmark className="h-5 w-5" />} title="还没有收藏文章" description="读到喜欢的文章，点击「收藏文章」，之后就能在这里找到它。" action={<Link href="/blog" className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">去发现好文章</Link>} />
            )
          )}

          {tab === "likes" && (
            likes.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {likes.map(({ id, createdAt, post }) => post ? (
                  <li key={id} className="group rounded-xl border border-line bg-paper p-4 transition-colors hover:border-accent/40 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs tracking-[0.04em] text-ink-faint">
                          {post.category?.name ?? "未分类"} · {post.publishedAt ? formatDate(post.publishedAt, "short") : ""} · {post.readingTime} 分钟阅读
                        </p>
                        <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug text-ink">
                          <Link href={`/blog/${post.slug}`} className="transition-colors group-hover:text-accent">{post.title}</Link>
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-7 text-ink-soft">{post.excerpt}</p>
                      </div>
                      <span className="hidden shrink-0 rounded-full bg-accent-soft p-2 text-accent sm:inline-flex"><Heart className="h-4 w-4 fill-current" /></span>
                    </div>
                    <div className="mt-3.5 flex items-center justify-between text-xs text-ink-faint">
                      <span>喜欢于 {formatDate(createdAt, "short")}</span>
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-ink transition-colors hover:text-accent">再读一遍 →</Link>
                    </div>
                  </li>
                ) : null)}
              </ul>
            ) : (
              <EmptyState className="mt-6 py-12" icon={<Heart className="h-5 w-5" />} title="还没有喜欢的文章" description="遇到有共鸣的内容，点一个喜欢，让作者知道。" action={<Link href="/blog" className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">去读文章</Link>} />
            )
          )}

          {tab === "comments" && (
            comments.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {comments.map((comment) => (
                  <li key={comment.id} className="rounded-xl border border-line bg-paper p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link href={`/blog/${comment.post.slug}#comments`} className="text-sm font-semibold text-ink hover:text-accent">评论于《{comment.post.title}》</Link>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold", COMMENT_STATUS_STYLE[comment.status] ?? "")}>{COMMENT_STATUS_LABEL[comment.status] ?? comment.status}</span>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink-soft">{comment.content}</p>
                    <p className="mt-2.5 text-xs text-ink-faint">{formatDateTime(comment.createdAt)}{comment.status === "PENDING" ? " · 管理员审核通过后公开展示" : comment.status === "HIDDEN" ? " · 该评论已被隐藏，仅你可见" : ""}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState className="mt-6 py-12" icon={<MessageCircle className="h-5 w-5" />} title="还没有发表过评论" description="读完文章后留下你的想法，和其他读者交流。" action={<Link href="/blog" className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">去读文章</Link>} />
            )
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-line bg-paper-raised p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-ink"><UserRound className="h-4 w-4 text-accent" /> 个人资料</h2>
            <p className="mt-1 text-sm text-ink-soft">昵称与简介会显示在你的评论旁。</p>
            <div className="mt-5"><ProfileInfoForm defaults={{ name: user.name, bio: user.bio ?? "", email: user.email }} /></div>
          </section>
          <section className="rounded-2xl border border-line bg-paper-raised p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-ink"><KeyRound className="h-4 w-4 text-accent" /> 修改密码</h2>
            <p className="mt-1 text-sm text-ink-soft">定期更换密码，保护你的账号安全。</p>
            <div className="mt-5"><PasswordForm /></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
