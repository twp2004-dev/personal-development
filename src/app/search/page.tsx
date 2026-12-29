import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText, FolderGit2, Search, SearchX } from "lucide-react";
import { prisma } from "@/lib/db";
import { PostCard } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";
import { EmptyState } from "@/components/ui/feedback";
import { firstParam } from "@/lib/utils";

const postInclude = {
  category: { select: { name: true, slug: true } },
  tags: { include: { tag: { select: { name: true, slug: true } } } },
} as const;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim().slice(0, 80) ?? "";
  return {
    title: q ? `搜索：${q}` : "搜索",
    description: q ? `在站内搜索「${q}」相关的文章和项目。` : "搜索站内的文章和项目。",
    alternates: { canonical: "/search" },
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = firstParam(sp.q)?.trim().slice(0, 80) ?? "";

  const [posts, projects, hotTags] = q
    ? await Promise.all([
        prisma.post.findMany({
          where: {
            status: "PUBLISHED",
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
              { plainText: { contains: q, mode: "insensitive" } },
              { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
            ],
          },
          orderBy: { publishedAt: "desc" },
          take: 20,
          include: postInclude,
        }),
        prisma.project.findMany({
          where: {
            status: "PUBLISHED",
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
              { plainText: { contains: q, mode: "insensitive" } },
              { techStack: { has: q } },
            ],
          },
          orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
          take: 12,
          include: { _count: { select: { likes: true } } },
        }),
        Promise.resolve([]),
      ])
    : await Promise.all([
        Promise.resolve([]),
        Promise.resolve([]),
        prisma.tag.findMany({
          orderBy: { posts: { _count: "desc" } },
          take: 14,
          include: { _count: { select: { posts: { where: { post: { status: "PUBLISHED" } } } } } },
        }),
      ]);

  const liveTags = hotTags.filter((t) => t._count.posts > 0);
  const total = posts.length + projects.length;

  return (
    <div className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Search · 搜索</p>
        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">找点什么？</h1>
        <p className="mt-4 text-[0.95rem] leading-8 text-ink-soft">在文章标题、摘要、正文、标签以及项目介绍中搜索。</p>

        <form action="/search" method="get" role="search" className="mt-7">
          <label htmlFor="search-q" className="sr-only">搜索关键词</label>
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-paper-raised p-2 shadow-[var(--shadow-soft)] transition-colors focus-within:border-accent/60">
            <Search className="ml-3 h-5 w-5 shrink-0 text-ink-faint" />
            <input
              id="search-q"
              name="q"
              type="search"
              defaultValue={q}
              maxLength={80}
              placeholder="输入关键词，例如：Next.js、独立开发、读书…"
              className="h-11 min-w-0 flex-1 bg-transparent px-2 text-base text-ink outline-none placeholder:text-ink-faint"
            />
            <button type="submit" className="glass-btn inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-accent px-6 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover">
              搜索
            </button>
          </div>
        </form>

        {!q && (
          <div className="mt-12">
            <h2 className="rule-label">热门标签</h2>
            {liveTags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {liveTags.map((tag) => (
                  <Link key={tag.id} href={`/search?q=${encodeURIComponent(tag.name)}`} className="glass-btn inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-raised px-4 py-2 text-sm text-ink-soft transition-colors hover:border-accent hover:text-accent">
                    #{tag.name}
                    <span className="text-xs text-ink-faint">{tag._count.posts}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-ink-faint">暂时没有可浏览的标签。</p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/blog" className="glass-btn inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-paper-raised px-5 text-sm font-semibold text-ink hover:border-accent/50 hover:text-accent">浏览全部文章 <ArrowUpRight className="h-3.5 w-3.5" /></Link>
              <Link href="/projects" className="glass-btn inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-paper-raised px-5 text-sm font-semibold text-ink hover:border-accent/50 hover:text-accent">浏览项目 <ArrowUpRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        )}
      </div>

      {q && (
        <div className="mx-auto mt-12 max-w-5xl">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-ink">
              「{q}」的搜索结果
            </h2>
            <p className="text-xs tracking-[0.08em] text-ink-faint">共找到 {total} 条结果</p>
          </div>

          {total === 0 ? (
            <EmptyState
              className="mt-8"
              icon={<SearchX className="h-5 w-5" />}
              title="没有找到相关内容"
              description="试试缩短关键词、换一种说法，或者浏览全部文章与项目。"
              action={<Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm hover:bg-accent-hover">浏览全部文章</Link>}
            />
          ) : (
            <div className="mt-10 space-y-14">
              {posts.length > 0 && (
                <section aria-labelledby="search-posts">
                  <h3 id="search-posts" className="flex items-center gap-2 font-serif text-xl font-bold text-ink">
                    <FileText className="h-4 w-4 text-accent" /> 文章 <span className="font-sans text-xs font-medium text-ink-faint">{posts.length}</span>
                  </h3>
                  <div className="mt-6 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post, index) => (
                      <PostCard key={post.id} post={post} index={index} />
                    ))}
                  </div>
                </section>
              )}
              {projects.length > 0 && (
                <section aria-labelledby="search-projects">
                  <h3 id="search-projects" className="flex items-center gap-2 font-serif text-xl font-bold text-ink">
                    <FolderGit2 className="h-4 w-4 text-accent" /> 项目 <span className="font-sans text-xs font-medium text-ink-faint">{projects.length}</span>
                  </h3>
                  <div className="mt-6 grid gap-x-8 gap-y-10 md:grid-cols-2">
                    {projects.map((project, index) => (
                      <ProjectCard key={project.id} project={project} index={index} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}