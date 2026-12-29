import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, BookOpen, CalendarDays, Heart, History, MessageCircle, PencilLine, Settings2, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth-guard";
import { cn, firstParam, formatDate, formatDateTime, initials } from "@/lib/utils";
import { EmptyState, FormAlert } from "@/components/ui/feedback";
import { POST_COVERS } from "@/components/post-card";

export const metadata: Metadata = {
  title: "个人中心",
  robots: { index: false, follow: false },
};

type TabKey = "reads" | "likes" | "comments" | "bookmarks";

const TABS = [
  { key: "reads", label: "最近阅读", icon: History },
  { key: "likes", label: "最近点赞", icon: Heart },
  { key: "comments", label: "最近评论", icon: MessageCircle },
  { key: "bookmarks", label: "我的收藏", icon: Bookmark },
] as const;

const TAB_TITLE: Record<TabKey, string> = {
  reads: "最近阅读的文章",
  likes: "最近点赞的文章",
  comments: "最近的评论",
  bookmarks: "我收藏的文章",
};

const COMMENT_STATUS_LABEL: Record<string, string> = { PENDING: "待审核", APPROVED: "已公开", HIDDEN: "已隐藏" };
const COMMENT_STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-accent-soft text-accent",
  APPROVED: "bg-forest/10 text-forest",
  HIDDEN: "bg-ink/8 text-ink-faint",
};

function isTabKey(value: string | undefined): value is TabKey {
  return value === "reads" || value === "likes" || value === "comments" || value === "bookmarks";
}

const postSelect = {
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  readingTime: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
} as const;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProfilePage({ searchParams }: Props) {
  const user = await requireUser("/profile");
  const sp = await searchParams;
  const welcome = firstParam(sp.welcome) === "1";
  const requested = firstParam(sp.tab);
  const tab: TabKey = isTabKey(requested) ? requested : "reads";

  const [readCount, likeCount, commentCount, bookmarkCount, reads, likes, comments, bookmarks] = await Promise.all([
    prisma.readingHistory.count({ where: { userId: user.id, post: { status: "PUBLISHED" } } }),
    prisma.like.count({ where: { userId: user.id, targetType: "POST", post: { status: "PUBLISHED" } } }),
    prisma.comment.count({ where: { authorId: user.id } }),
    prisma.bookmark.count({ where: { userId: user.id, post: { status: "PUBLISHED" } } }),
    tab === "reads"
      ? prisma.readingHistory.findMany({
          where: { userId: user.id, post: { status: "PUBLISHED" } },
          orderBy: { viewedAt: "desc" },
          take: 30,
          include: { post: { select: postSelect } },
        })
      : Promise.resolve([]),
    tab === "likes"
      ? prisma.like.findMany({
          where: { userId: user.id, targetType: "POST", post: { status: "PUBLISHED" } },
          orderBy: { createdAt: "desc" },
          take: 30,
          include: { post: { select: postSelect } },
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
    tab === "bookmarks"
      ? prisma.bookmark.findMany({
          where: { userId: user.id, post: { status: "PUBLISHED" } },
          orderBy: { createdAt: "desc" },
          take: 30,
          include: { post: { select: postSelect } },
        })
      : Promise.resolve([]),
  ]);

  const stats = [
    { tab: "reads" as const, label: "最近阅读", value: readCount, icon: History },
    { tab: "likes" as const, label: "最近点赞", value: likeCount, icon: Heart },
    { tab: "comments" as const, label: "最近评论", value: commentCount, icon: MessageCircle },
    { tab: "bookmarks" as const, label: "收藏", value: bookmarkCount, icon: Bookmark },
  ];

  const postItems =
    tab === "reads"
      ? reads.map((item) => ({ id: item.id, post: item.post, action: "阅读于", time: formatDateTime(item.viewedAt), href: `/blog/${item.post.slug}` }))
      : tab === "likes"
        ? likes.filter((item) => item.post).map((item) => ({ id: item.id, post: item.post!, action: "点赞于", time: formatDateTime(item.createdAt), href: item.post!.slug ? `/blog/${item.post!.slug}` : "/blog" }))
        : tab === "bookmarks"
          ? bookmarks.map((item) => ({ id: item.id, post: item.post, action: "收藏于", time: formatDateTime(item.createdAt), href: `/blog/${item.post.slug}` }))
          : [];

  return (
    <div className="wrap py-10 sm:py-14">
      {welcome && (
        <div className="mb-6">
          <FormAlert type="success">欢迎加入！账号已创建并自动登录。完善一下简介，然后去读读文章吧。</FormAlert>
        </div>
      )}

      <header className="glass relative overflow-hidden rounded-[18px]">
        <div className="hero-dots relative h-24 overflow-hidden bg-accent-soft/60 sm:h-28">
          <div aria-hidden="true" className="flex h-full items-center justify-end gap-6 overflow-hidden px-10 font-serif text-7xl font-black text-accent/[0.11] sm:text-8xl">
            <span>读</span><span>写</span><span>想</span>
          </div>
        </div>
        <div className="px-5 pb-7 sm:px-8">
          <div className="-mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Link href="/profile/edit" aria-label="更换头像并编辑资料" title="点击更换头像" className="glass-btn relative -mt-1 inline-flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[20px] bg-accent font-serif text-3xl font-bold text-accent-ink">
                {user.image ? <Image src={user.image} alt={`${user.name} 的头像`} fill sizes="192px" className="object-cover" /> : initials(user.name)}
                <span className="absolute inset-x-0 bottom-0 bg-ink/65 py-1 text-center text-[0.66rem] font-semibold text-white">更换头像</span>
              </Link>
              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">{user.name}</h1>
                  {user.role === "ADMIN" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.68rem] font-semibold text-accent"><ShieldCheck className="h-3 w-3" /> 站长</span>
                  )}
                </div>
                <p className="mt-1 break-all text-sm text-ink-faint">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pb-1">
              <Link href="/profile/edit" className="glass-btn inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"><PencilLine className="h-4 w-4" /> 编辑资料</Link>
              {user.role === "ADMIN" && (
                <Link href="/dashboard" className="glass-btn inline-flex h-10 items-center gap-2 rounded-full bg-paper-raised/60 px-4 text-sm font-semibold text-ink transition-colors hover:text-accent"><Settings2 className="h-4 w-4" /> 进入后台</Link>
              )}
              <Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-paper-raised/60 px-4 text-sm font-semibold text-ink transition-colors hover:text-accent">去读文章</Link>
            </div>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-soft">{user.bio || "这个人很安静，还没有写个人简介。"}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-faint"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(user.createdAt, "long")} 加入</p>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5 sm:grid-cols-4 sm:max-w-2xl">
            {stats.map(({ tab: key, label, value, icon: Icon }) => (
              <Link key={key} href={`/profile?tab=${key}`} aria-current={tab === key ? "page" : undefined} className={cn("glass-btn rounded-[14px] px-4 py-3", tab === key ? "bg-accent-soft text-accent" : "bg-paper-raised/45 text-ink hover:text-accent")}>
                <span className={cn("flex items-center gap-1.5 text-xs", tab === key ? "text-accent/85" : "text-ink-faint")}><Icon className="h-3.5 w-3.5" /> {label}</span>
                <span className="mt-1 block font-serif text-2xl font-bold tabular-nums">{value}</span>
              </Link>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-labelledby="activity-title" className="glass min-w-0 rounded-[18px] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <h2 id="activity-title" className="font-serif text-xl font-bold tracking-tight text-ink">
              {TAB_TITLE[tab]}
            </h2>
            <span className="text-xs text-ink-faint">仅显示最近 30 条</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="个人动态">
            {TABS.map(({ key, label, icon: Icon }) => (
              <Link key={key} href={`/profile?tab=${key}`} role="tab" aria-selected={tab === key} className={cn("glass-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors", tab === key ? "bg-accent-soft text-accent" : "bg-paper-raised/45 text-ink-soft hover:text-accent")}>
                <Icon className="h-3.5 w-3.5" /> {label}
              </Link>
            ))}
          </div>

          {tab === "comments" ? (
            comments.length > 0 ? (
              <ul className="mt-6 space-y-3.5">
                {comments.map((comment) => (
                  <li key={comment.id} className="rounded-[14px] border border-line/80 bg-paper-deep/55 p-4 sm:p-5">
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
              <EmptyState className="mt-6 py-12" icon={<MessageCircle className="h-5 w-5" />} title="还没有发表过评论" description="读完文章后留下你的想法，和其他读者交流。" action={<Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover">去读文章</Link>} />
            )
          ) : postItems.length > 0 ? (
            <ul className="mt-6 space-y-3.5">
              {postItems.map(({ id, post, action, time, href }, index) => (
                <li key={id} className="group rounded-[14px] border border-line/80 bg-paper-deep/55 p-3.5 transition-colors hover:border-accent/35 sm:p-4">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs tracking-[0.03em] text-ink-faint">
                        {post.category?.name ?? "未分类"} · {post.publishedAt ? formatDate(post.publishedAt, "short") : ""} · {post.readingTime} 分钟阅读
                      </p>
                      <h3 className="mt-1.5 font-serif text-[1.02rem] font-bold leading-snug text-ink sm:text-lg">
                        <Link href={href} className="transition-colors group-hover:text-accent">{post.title}</Link>
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink-soft">{post.excerpt}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-faint">
                        <span>{action} {time}</span>
                        <Link href={href} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">继续阅读 <ArrowUpRight className="h-3.5 w-3.5" /></Link>
                      </div>
                    </div>
                    <Link href={href} tabIndex={-1} aria-hidden="true" className="cover-zoom relative hidden h-[5.25rem] w-[8.5rem] shrink-0 overflow-hidden rounded-xl border border-line/70 bg-paper sm:block">
                      <Image src={post.coverImage || POST_COVERS[index % POST_COVERS.length]} alt="" fill sizes="136px" className="object-cover" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : tab === "reads" ? (
            <EmptyState className="mt-6 py-12" icon={<BookOpen className="h-5 w-5" />} title="还没有阅读记录" description="登录后打开任意一篇文章，这里会自动留下你的阅读足迹。" action={<Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover">去读文章</Link>} />
          ) : tab === "likes" ? (
            <EmptyState className="mt-6 py-12" icon={<Heart className="h-5 w-5" />} title="还没有喜欢的文章" description="遇到有共鸣的内容，点一个喜欢，让作者知道。" action={<Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover">去读文章</Link>} />
          ) : (
            <EmptyState className="mt-6 py-12" icon={<Bookmark className="h-5 w-5" />} title="还没有收藏文章" description="读到喜欢的文章，点击「收藏文章」，之后就能在这里找到它。" action={<Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover">去发现好文章</Link>} />
          )}
        </section>

        <aside className="space-y-5">
          <section className="glass rounded-[18px] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-base font-bold text-accent">
                {user.image ? <Image src={user.image} alt="" fill sizes="48px" className="object-cover" /> : initials(user.name)}
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-serif text-lg font-bold text-ink">{user.name}</h2>
                <p className="truncate text-xs text-ink-faint">{user.email}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-ink-soft">{user.bio || "还没有填写个人简介。"}</p>
            <Link href="/profile/edit" className="glass-btn mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"><PencilLine className="h-4 w-4" /> 编辑资料 / 更换头像</Link>
            <p className="mt-3 text-center text-xs leading-6 text-ink-faint">可以修改昵称、简介与密码</p>
          </section>
          <section className="glass rounded-[18px] p-5 sm:p-6">
            <h2 className="font-serif text-lg font-bold text-ink">我的足迹</h2>
            <p className="mt-1 text-xs leading-6 text-ink-faint">阅读历史在登录状态下打开文章时自动记录；点赞、评论与收藏也会汇总在这里。</p>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between"><dt className="text-ink-soft">读过的文章</dt><dd className="font-semibold tabular-nums text-ink">{readCount} 篇</dd></div>
              <div className="flex items-center justify-between"><dt className="text-ink-soft">点过的赞</dt><dd className="font-semibold tabular-nums text-ink">{likeCount} 个</dd></div>
              <div className="flex items-center justify-between"><dt className="text-ink-soft">发表过的评论</dt><dd className="font-semibold tabular-nums text-ink">{commentCount} 条</dd></div>
              <div className="flex items-center justify-between"><dt className="text-ink-soft">收藏的文章</dt><dd className="font-semibold tabular-nums text-ink">{bookmarkCount} 篇</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
