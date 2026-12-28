import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PostEditor } from "@/components/dashboard/post-editor";
import { firstParam, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "编辑文章" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [post, categories] = await Promise.all([
    prisma.post.findUnique({
      where: { id },
      include: { tags: { include: { tag: { select: { name: true } } } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!post) notFound();

  const initial = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    coverImage: post.coverImage ?? "",
    categoryId: post.categoryId ?? "",
    tags: post.tags.map(({ tag }) => tag.name).join(", "),
    status: post.status,
    featured: post.featured,
    contentHtml: post.contentHtml,
    contentJson: JSON.stringify(post.contentJson ?? {}),
    publishedSlug: post.slug,
    updatedAt: formatDateTime(post.updatedAt),
  };

  return <PostEditor categories={categories} initial={initial} saved={firstParam(sp.saved) === "1"} />;
}
