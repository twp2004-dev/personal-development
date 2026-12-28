import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FolderOpen } from "lucide-react";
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
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "分类未找到" };
  return {
    title: category.name,
    description: category.description || `分类「${category.name}」下的全部文章。`,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const where = { status: "PUBLISHED" as const, categoryId: category.id };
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
        <span className="text-ink-soft">分类</span>
      </nav>

      <header className="mt-7 border-b border-line pb-9">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <FolderOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="eyebrow">Category · 分类</p>
            <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">{category.name}</h1>
          </div>
        </div>
        <p className="mt-5 max-w-2xl text-[0.95rem] leading-8 text-ink-soft">
          {category.description || `属于「${category.name}」分类的文章。`}
        </p>
        <p className="mt-3 text-xs tracking-[0.08em] text-ink-faint">共 {total} 篇文章</p>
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
              <Pagination page={page} totalPages={totalPages} total={total} basePath={`/categories/${category.slug}`} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={<FolderOpen className="h-5 w-5" />}
            title="这个分类下暂时没有文章"
            description="换个分类看看，或回到全部文章列表。"
            action={<Link href="/blog" className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">全部文章</Link>}
          />
        )}
      </div>
    </div>
  );
}
