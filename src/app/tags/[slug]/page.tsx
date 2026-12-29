import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hash } from "lucide-react";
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
  const { page, skip, total } = pageRange(count, parsePage(firstParam(sp.page)), PAGE_SIZE);
  const posts = await prisma.post.findMany({ where, orderBy: { publishedAt: "desc" }, skip, take: PAGE_SIZE, include: postInclude });

  return (
    <div className="wrap py-12 sm:py-16">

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
            <div className="flex flex-col gap-4">
              {posts.map((post, index) => (
                <PostRow key={post.id} post={post} index={index} priority={index < 2} />
              ))}
            </div>
            <div className="mt-8">
              <BreadcrumbPager
                crumbs={[{ label: "首页", href: "/" }, { label: "文章列表", href: "/blog" }, { label: `#${tag.name}` }]}
                label={`标签 · #${tag.name}`}
                page={page}
                total={total}
                pageSize={PAGE_SIZE}
                basePath={`/tags/${tag.slug}`}
              />
            </div>
          </>
        ) : (
          <EmptyState
            icon={<Hash className="h-5 w-5" />}
            title="这个标签下暂时没有已发布的文章"
            description="标签已创建，但还没有公开文章使用它。"
            action={<Link href="/blog" className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm hover:bg-accent-hover">全部文章</Link>}
          />
        )}
      </div>
    </div>
  );
}