import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hash } from "lucide-react";
import { prisma } from "@/lib/db";
import { PostCard } from "@/components/post-card";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/ui/feedback";
import { firstParam, pageRange, parsePage } from "@/lib/utils";

const PAGE_SIZE = 9;
const postInclude = {
  category: { select: { name: true, slug: true } },
  tags: { include: { tag: { select: { name: true, slug: true } } } },
} as const;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tag = await prisma.tag.findUnique({ where: { slug } });
  if (!tag) return { title: "标签未找到" };
  return {
    title: `#${tag.name}`,
    description: `带有「${tag.name}」标签的全部文章。`,
    alternates: { canonical: `/tags/${tag.slug}` },
  };
}

export default async function TagPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const tag = await prisma.tag.findUnique({ where: { slug } });
  if (!tag) notFound();

  const where = { status: "PUBLISHED" as const, tags: { some: { tagId: tag.id } } };
  const count = await prisma.post.count({ where });
  const { page, totalPages, skip, total } = pageRange(count, parsePage(firstParam(sp.page)), PAGE_SIZE);
  const posts = await prisma.post.findMany({ where, orderBy: { publishedAt: "desc" }, skip, take: PAGE_SIZE, include: postInclude });

  return (
    <div className="wrap py-12 sm:py-16">
      <nav aria-label="面包屑" className="flex items-center gap-2 text-xs tracking-[0.08em] text-ink-faint">
        <Link href="/" className="hover:text-accent">首页</Link>
        <span aria-hidden="true">/</span>
        <Link href="/blog" className="hover:text-accent">文章</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-soft">标签</span>
      </nav>

      <header className="mt-7 border-b border-line pb-9">
        <p className="eyebrow">Tag · 标签</p>
        <h1 className="mt-3 flex items-baseline gap-1 font-serif text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          <span className="text-accent">#</span>{tag.name}
        </h1>
        <p className="mt-4 max-w-2xl text-[0.95rem] leading-8 text-ink-soft">所有带有「{tag.name}」标签的文章，共 {total} 篇。</p>
      </header>

      <div className="mt-10">
        {posts.length > 0 ? (
          <>
            <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <PostCard key={post.id} post={post} index={index} priority={index < 3} />
              ))}
            </div>
            <div className="mt-14">
              <Pagination page={page} totalPages={totalPages} total={total} basePath={`/tags/${tag.slug}`} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={<Hash className="h-5 w-5" />}
            title="这个标签下暂时没有已发布的文章"
            description="标签已创建，但还没有公开文章使用它。"
            action={<Link href="/blog" className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">全部文章</Link>}
          />
        )}
      </div>
    </div>
  );
}
