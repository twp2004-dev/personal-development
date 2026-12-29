import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bookmark, Code2, Mail, PenLine, Sparkles, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";
import { PostCard, type PostCardData } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { formatDate, formatMonthDay } from "@/lib/utils";

const postInclude = {
  category: { select: { name: true, slug: true } },
  tags: { include: { tag: { select: { name: true, slug: true } } } },
} as const;

export default async function HomePage() {
  const settings = await getSiteSettings();
  const [featuredRaw, latestRaw, projects, categories, tags, postCount, projectCount, readerCount] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: { publishedAt: "desc" },
      take: 1,
      include: postInclude,
    }),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 7,
      include: postInclude,
    }),
    prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
      include: { _count: { select: { likes: true } } },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: { where: { status: "PUBLISHED" } } } } },
    }),
    prisma.tag.findMany({
      orderBy: { posts: { _count: "desc" } },
      take: 10,
      include: { _count: { select: { posts: { where: { post: { status: "PUBLISHED" } } } } } },
    }),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count(),
  ]);

  const featured = featuredRaw[0] ?? latestRaw[0] ?? null;
  const latest = latestRaw.filter((p) => p.id !== featured?.id).slice(0, 3) as PostCardData[];
  const liveCategories = categories.filter((c) => c._count.posts > 0);
  const liveTags = tags.filter((t) => t._count.posts > 0);

  return (
    <>
      {/* ---------- Hero：浅蓝白首屏 ---------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-accent-soft/70 blur-3xl" />
        <div className="wrap relative grid items-center gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="reveal inline-flex items-center gap-2.5 rounded-full border border-line bg-paper-raised/80 px-3.5 py-1.5 text-[0.76rem] font-semibold tracking-[0.06em] text-accent backdrop-blur-sm">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              {settings.heroKicker}
            </p>
            <h1 className="reveal reveal-1 mt-6 max-w-[13em] font-serif text-[clamp(2.05rem,4.5vw,3.5rem)] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink">
              {/* 在中文逗号处断行：标题前半句与后半句各自成行，不让「留下」被拆开。 */}
              {settings.heroTitle.split(/(?<=，)/).map((part, index) => (
                <span key={index} className="block">
                  {part}
                </span>
              ))}
            </h1>
            <p className="reveal reveal-2 mt-6 max-w-xl text-[1.02rem] leading-8 text-ink-soft">
              {settings.heroDescription}
            </p>
            <div className="reveal reveal-3 mt-9 flex flex-wrap items-center gap-3.5">
              <Link href="/blog" className={buttonClasses({ variant: "primary", size: "lg", className: "group px-7" })}>
                开始阅读
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link href="/projects" className={buttonClasses({ variant: "outline", size: "lg", className: "bg-paper-raised/70 px-7 backdrop-blur-sm" })}>
                看看项目
              </Link>
            </div>

            <dl className="reveal reveal-4 mt-11 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-[0.74rem] tracking-[0.06em] text-ink-faint">已发布文章</dt>
                <dd className="mt-1 font-serif text-[1.9rem] font-bold leading-tight text-ink">{postCount}<span className="ml-1 text-sm font-normal text-ink-faint">篇</span></dd>
              </div>
              <div className="border-l border-line/80 pl-4 sm:pl-6">
                <dt className="text-[0.74rem] tracking-[0.06em] text-ink-faint">项目作品</dt>
                <dd className="mt-1 font-serif text-[1.9rem] font-bold leading-tight text-ink">{projectCount}<span className="ml-1 text-sm font-normal text-ink-faint">个</span></dd>
              </div>
              <div className="border-l border-line/80 pl-4 sm:pl-6">
                <dt className="text-[0.74rem] tracking-[0.06em] text-ink-faint">社区读者</dt>
                <dd className="mt-1 font-serif text-[1.9rem] font-bold leading-tight text-ink">{readerCount}<span className="ml-1 text-sm font-normal text-ink-faint">位</span></dd>
              </div>
            </dl>
          </div>

          {/* 本期推荐：干净的白色卡片，去掉叠卡与悬浮徽章 */}
          <div className="reveal reveal-2 relative lg:col-span-5">
            {featured ? (
              <article className="overflow-hidden rounded-[22px] border border-line bg-paper-raised shadow-[var(--shadow-soft)]">
                <div className="flex items-center justify-between border-b border-line/70 px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent">
                    <Sparkles className="h-3.5 w-3.5" /> 本期推荐
                  </span>
                  <span className="font-mono text-[0.68rem] text-ink-faint">No. {String(postCount).padStart(2, "0")}</span>
                </div>
                <Link href={`/blog/${featured.slug}`} className="cover-zoom group relative block aspect-[16/9] overflow-hidden bg-paper-deep">
                  <Image
                    src={featured.coverImage || "/covers/paper.svg"}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1024px) 480px, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </Link>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2 text-[0.72rem] text-ink-faint">
                    {featured.category && <span className="font-semibold text-accent">{featured.category.name}</span>}
                    <span>·</span>
                    <time dateTime={featured.publishedAt ? new Date(featured.publishedAt).toISOString() : undefined}>{formatDate(featured.publishedAt)}</time>
                    <span>·</span>
                    <span>{featured.readingTime} 分钟阅读</span>
                  </div>
                  <h2 className="mt-3 font-serif text-[1.45rem] font-bold leading-snug tracking-tight text-ink">
                    <Link href={`/blog/${featured.slug}`} className="transition-colors hover:text-accent">{featured.title}</Link>
                  </h2>
                  <p className="mt-2.5 line-clamp-2 text-sm leading-7 text-ink-soft">{featured.excerpt}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {featured.tags.slice(0, 3).map(({ tag }) => (
                        <span key={tag.slug} className="rounded-full bg-accent-soft/70 px-2.5 py-0.5 text-[0.7rem] text-accent">#{tag.name}</span>
                      ))}
                    </div>
                    <Link href={`/blog/${featured.slug}`} aria-label={`阅读《${featured.title}》`} className="glass-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-all duration-300 hover:bg-accent-hover">
                      <ArrowUpRight className="h-[18px] w-[18px]" />
                    </Link>
                  </div>
                </div>
              </article>
            ) : (
              <div className="rounded-[22px] border border-line bg-paper-raised p-8 shadow-[var(--shadow-soft)]">
                <p className="eyebrow">本期推荐</p>
                <h2 className="mt-4 font-serif text-2xl font-bold">第一篇文章正在路上</h2>
                <p className="mt-3 text-sm leading-7 text-ink-soft">站点内容尚未初始化。管理员可以登录后台发布文章与项目；若刚完成部署，请运行种子脚本导入示例内容。</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- 最新文章 ---------- */}
      <section className="wrap border-t border-line pt-16 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2"><PenLine className="h-3.5 w-3.5" /> Latest Notes</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,3vw,2.3rem)] font-bold tracking-tight text-ink">最近写下的</h2>
          </div>
          <Link href="/blog" className="link-underline inline-flex items-center gap-1.5 pb-1 text-sm font-semibold text-accent">
            查看全部文章 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {latest.length > 0 ? (
          <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((post, index) => (
              <PostCard key={post.id} post={post} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-10"
            icon={<PenLine className="h-5 w-5" />}
            title="还没有已发布的文章"
            description="登录管理员后台，发布第一篇文章，它会出现在这里。"
          />
        )}
      </section>

      {/* ---------- 主题分类 ---------- */}
      {liveCategories.length > 0 && (
        <section className="wrap pt-20 lg:pt-24">
          <div className="rule-label">沿着主题阅读</div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {liveCategories.slice(0, 4).map((category, index) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group card-lift relative flex flex-col justify-between rounded-2xl border border-line/80 bg-paper-raised/85 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-accent-soft/80 px-2.5 font-mono text-[0.68rem] font-semibold tracking-[0.08em] text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <ArrowUpRight className="h-4 w-4 text-ink-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
                <h3 className="mt-7 font-serif text-[1.35rem] font-bold tracking-tight text-ink transition-colors group-hover:text-accent">{category.name}</h3>
                <p className="mt-2 line-clamp-2 text-[0.84rem] leading-6 text-ink-soft">{category.description || `关于${category.name}的思考与记录。`}</p>
                <p className="mt-5 text-[0.74rem] tracking-[0.04em] text-ink-faint">{category._count.posts} 篇文章</p>
              </Link>
            ))}
          </div>
          {liveTags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.76rem] font-semibold tracking-[0.06em] text-ink-faint">热门标签</span>
              {liveTags.map((tag) => (
                <Link key={tag.id} href={`/tags/${tag.slug}`} className="glass-btn rounded-full border border-line bg-paper-raised/70 px-3 py-1 text-[0.78rem] text-ink-soft transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent">
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ---------- 项目作品：浅蓝底上的白色作品卡 ---------- */}
      <section className="wrap pt-20 lg:pt-24">
        <div className="relative overflow-hidden rounded-[28px] border border-line/80 bg-accent-soft/55 px-6 py-12 sm:px-10 sm:py-14 lg:px-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-paper-raised/70 blur-2xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-paper/70 blur-2xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-accent">
                <Code2 className="h-3.5 w-3.5" /> Selected Works
              </p>
              <h2 className="mt-3 max-w-[16em] font-serif text-[clamp(1.7rem,3vw,2.3rem)] font-bold leading-tight tracking-tight text-ink">把想法做成作品</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-ink-soft">一些已经上线、仍在迭代、或者值得被记录下来的项目。</p>
            </div>
            <Link href="/projects" className="glass-btn inline-flex items-center gap-1.5 rounded-full border border-line-strong/80 bg-paper-raised/75 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-paper-raised hover:text-accent">
              全部项目 <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {projects.length > 0 ? (
            <div className="relative mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          ) : (
            <div className="relative mt-10 rounded-2xl border border-dashed border-line-strong px-6 py-12 text-center text-sm text-ink-soft">
              项目作品正在整理中，敬请期待。
            </div>
          )}
        </div>
      </section>

      {/* ---------- 作者与社区 ---------- */}
      <section className="wrap pt-20 lg:pt-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow">About the Author</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,3vw,2.3rem)] font-bold tracking-tight text-ink">
              你好，我是{settings.authorName}。
            </h2>
            <p className="mt-5 max-w-xl text-[0.98rem] leading-8 text-ink-soft">{settings.authorBio}</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link href="/about" className={buttonClasses({ variant: "primary", size: "md" })}>
                了解更多 <ArrowRight className="h-4 w-4" />
              </Link>
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="link-underline inline-flex items-center gap-1.5 pb-0.5 text-sm font-medium text-ink-soft hover:text-accent">
                  <Mail className="h-4 w-4" /> 给我写信
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[22px] border border-line bg-paper-raised p-7 shadow-[var(--shadow-soft)] sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-accent-soft/80 blur-2xl" />
              <div className="relative flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent"><Users className="h-[18px] w-[18px]" /></span>
                <div>
                  <h3 className="font-serif text-xl font-bold text-ink">加入读者社区</h3>
                  <p className="mt-1.5 text-sm leading-7 text-ink-soft">注册后可以发表评论、为喜欢的文章与项目点赞，并把想反复读的文章收进个人书架。</p>
                </div>
              </div>
              <ul className="relative mt-5 grid gap-2.5 text-sm text-ink-soft sm:grid-cols-2">
                <li className="flex items-center gap-2"><Bookmark className="h-4 w-4 text-accent" /> 收藏文章，随时回看</li>
                <li className="flex items-center gap-2"><PenLine className="h-4 w-4 text-accent" /> 留下你的思考与回复</li>
                <li className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-accent" /> 为好内容点赞</li>
                <li className="flex items-center gap-2"><Code2 className="h-4 w-4 text-accent" /> 关注项目的最新进展</li>
              </ul>
              <div className="relative mt-6 flex flex-wrap gap-3">
                <Link href="/register" className={buttonClasses({ variant: "primary", size: "md" })}>免费注册</Link>
                <Link href="/login" className={buttonClasses({ variant: "outline", size: "md", className: "bg-paper-raised" })}>已有账号，登录</Link>
              </div>
            </div>
            <p className="mt-3 flex items-center justify-end gap-1.5 text-[0.72rem] text-ink-faint">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-forest" />
              最近更新于 {formatMonthDay(new Date())} · 持续写作中
            </p>
          </div>
        </div>
      </section>
    </>
  );
}