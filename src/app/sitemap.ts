import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${base}`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/blog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/projects`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
  ];
  try {
    const [posts, projects, categories, tags] = await Promise.all([
      prisma.post.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" }, take: 5000 }),
      prisma.project.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1000 }),
      prisma.category.findMany({ where: { posts: { some: { status: "PUBLISHED" } } }, select: { slug: true }, take: 1000 }),
      prisma.tag.findMany({ where: { posts: { some: { post: { status: "PUBLISHED" } } } }, select: { slug: true }, take: 2000 }),
    ]);
    return [
      ...staticEntries,
      ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
      ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
      ...categories.map((c) => ({ url: `${base}/categories/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.5 })),
      ...tags.map((t) => ({ url: `${base}/tags/${t.slug}`, changeFrequency: "weekly" as const, priority: 0.4 })),
    ];
  } catch (error) {
    console.error("sitemap: database unavailable, returning static entries", error);
    return staticEntries;
  }
}
