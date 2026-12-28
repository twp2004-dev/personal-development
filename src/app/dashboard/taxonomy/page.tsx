import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { TaxonomyManager } from "@/components/dashboard/taxonomy-manager";

export const metadata: Metadata = { title: "分类与标签" };

export default async function DashboardTaxonomyPage() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ name: "asc" }],
      select: { id: true, name: true, slug: true, description: true, _count: { select: { posts: true } } },
    }),
    prisma.tag.findMany({
      orderBy: [{ name: "asc" }],
      select: { id: true, name: true, slug: true, _count: { select: { posts: true } } },
    }),
  ]);

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Taxonomy · 分类与标签</p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">分类与标签</h1>
        <p className="mt-2 text-sm text-ink-soft">维护内容组织方式。删除分类只会让文章变为未分类，删除标签只会解除关联，文章内容不会被删除。</p>
      </header>
      <TaxonomyManager
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, count: c._count.posts }))}
        tags={tags.map((t) => ({ id: t.id, name: t.name, slug: t.slug, count: t._count.posts }))}
      />
    </div>
  );
}
