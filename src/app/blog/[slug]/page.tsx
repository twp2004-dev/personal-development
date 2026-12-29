import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, MessageCircle, Tag } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-guard";
import { sanitizeContentHtml } from "@/lib/sanitize";
import { getSiteUrl, absoluteUrl, formatDate, initials } from "@/lib/utils";
import { POST_COVERS, PostCard } from "@/components/post-card";
import { ReadingProgress } from "@/components/reading-progress";
import { PostActions } from "@/components/post-actions";
import { CommentSection, type CommentView } from "@/components/comments";
import { ViewCounter } from "@/components/view-counter";
import { TableOfContents } from "@/components/table-of-contents";
import { buildTableOfContents } from "@/lib/toc";

const postInclude = {
  category: { select: { name: true, slug: true } },
  tags: { include: { tag: { select: { name: true, slug: true } } } },
} as const;

type Props = { params: Promise<{ slug: string }> };

async function getPublishedPost(slug: string) {
  return prisma.post.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      ...postInclude,
      author: { select: { id: true, name: true, bio: true, role: true } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { tags: { include: { tag: { select: { name: true } } } } },
  });
  if (!post) return { title: "文章未找到" };
  const image = absoluteUrl(post.coverImage || POST_COVERS[0]);
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags.map(({ tag }) => tag.name),
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: absoluteUrl(`/blog/${post.slug}`),
      publishedTime: (post.publishedAt ?? post.createdAt).toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      tags: post.tags.map(({ tag }) => tag.name),
      images: [{ url: image, width: 1200, height: 675, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  };
}

export default async function PostDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  const user = await getCurrentUser();
  const tagIds = post.tags.map(({ tagId }) => tagId);
  const relatedWhere = {
    status: "PUBLISHED" as const,
    id: { not: post.id },
    ...(post.categoryId || tagIds.length > 0
      ? {
          OR: [
            ...(post.categoryId ? [{ categoryId: post.categoryId }] : []),
            ...(tagIds.length > 0 ? [{ tags: { some: { tagId: { in: tagIds } } } }] : []),
          ],
        }
      : {}),
  };

  const [comments, likeCount, bookmarkCount, liked, bookmarked, related] = await Promise.all([
    prisma.comment.findMany({
      where: { postId: post.id, parentId: null, status: "APPROVED" },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        content: true,
        createdAt: true,
        parentId: true,
        author: { select: { id: true, name: true, role: true } },
        replies: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            content: true,
            createdAt: true,
            parentId: true,
            author: { select: { id: true, name: true, role: true } },
          },
        },
      },
    }),
    prisma.like.count({ where: { targetType: "POST", postId: post.id } }),
    prisma.bookmark.count({ where: { postId: post.id } }),
    user ? prisma.like.findFirst({ where: { userId: user.id, targetType: "POST", postId: post.id }, select: { id: true } }) : null,
    user ? prisma.bookmark.findUnique({ where: { userId_postId: { userId: user.id, postId: post.id } }, select: { id: true } }) : null,
    prisma.post.findMany({ where: relatedWhere, orderBy: { publishedAt: "desc" }, take: 3, include: postInclude }),
  ]);

  const commentViews: CommentView[] = comments.map((c) => ({
    id: c.id,
    content: c.content,
    createdAt: c.createdAt.toISOString(),
    parentId: c.parentId,
    author: { id: c.author.id, name: c.author.name, role: c.author.role },
    replies: c.replies.map((r) => ({
      id: r.id,
      content: r.content,
      createdAt: r.createdAt.toISOString(),
      parentId: r.parentId,
      author: { id: r.author.id, name: r.author.name, role: r.author.role },
    })),
  }));
  const commentTotal = commentViews.reduce((sum, c) => sum + 1 + c.replies.length, 0);

  const cover = post.coverImage || POST_COVERS[0];
  const siteUrl = getSiteUrl();
  const published = post.publishedAt ?? post.createdAt;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: published.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: post.author.name, url: absoluteUrl("/about") },
    publisher: { "@type": "Person", name: post.author.name },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${siteUrl}/blog/${post.slug}` },
    image: [absoluteUrl(cover)],
    keywords: post.tags.map(({ tag }) => tag.name).join(","),
    wordCount: post.plainText.length,
  };
  const safeHtml = sanitizeContentHtml(post.contentHtml);
  const { html: articleHtml, headings } = buildTableOfContents(safeHtml);
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd }} />

      <article className="pb-16 pt-9 sm:pt-12">
        <header className="wrap-narrow">
          <div className="flex items-center justify-between gap-4">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] text-ink-faint transition-colors hover:text-accent">
              <ArrowLeft className="h-3.5 w-3.5" /> 返回文章列表
            </Link>
            {post.category && (
              <Link href={`/categories/${post.category.slug}`} className="rounded-full border border-accent/25 bg-accent-soft px-3.5 py-1 text-xs font-semibold tracking-[0.05em] text-accent transition-colors hover:border-accent">
                {post.category.name}
              </Link>
            )}
          </div>

          <h1 className="mt-6 text-balance font-serif text-[2.1rem] font-bold leading-[1.22] tracking-tight text-ink sm:text-[2.75rem] lg:text-[3rem]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-5 font-serif text-[1.08rem] leading-9 text-ink-soft sm:text-[1.15rem]">{post.excerpt}</p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-line py-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft font-serif text-sm font-semibold text-accent">
                {initials(post.author.name)}
              </span>
              <div className="leading-tight">
                <Link href="/about" className="text-sm font-semibold text-ink hover:text-accent">{post.author.name}</Link>
                <p className="mt-0.5 text-[0.68rem] tracking-[0.06em] text-ink-faint">作者</p>
              </div>
            </div>
            <span aria-hidden="true" className="hidden h-6 w-px bg-line sm:block" />
            <span className="inline-flex items-center gap-1.5 text-[0.8rem] text-ink-soft">
              <CalendarDays className="h-3.5 w-3.5 text-ink-faint" />
              <time dateTime={published.toISOString()}>{formatDate(published, "long")}</time>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[0.8rem] text-ink-soft">
              <Clock className="h-3.5 w-3.5 text-ink-faint" /> 约 {post.readingTime} 分钟阅读
            </span>
            <ViewCounter postId={post.id} initialCount={post.viewCount} />
            <a href="#comments" className="inline-flex items-center gap-1.5 text-[0.8rem] text-ink-soft transition-colors hover:text-accent">
              <MessageCircle className="h-3.5 w-3.5 text-ink-faint" /> {commentTotal} 条评论
            </a>
          </div>
        </header>

        <div className="wrap mt-8 sm:mt-10">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-paper-deep sm:aspect-[2/1]">
            <Image src={cover} alt={`《${post.title}》题图`} fill priority sizes="(min-width: 1240px) 1160px, 100vw" className="object-cover" />
          </div>
        </div>

        <div className="wrap-narrow mt-10 sm:mt-12">
          <TableOfContents headings={headings} />
          {articleHtml ? (
            <div className={headings.length > 0 ? "prose-editorial mt-10" : "prose-editorial"} dangerouslySetInnerHTML={{ __html: articleHtml }} />
          ) : (
            <p className="text-sm text-ink-faint">这篇文章没有正文内容。</p>
          )}

          {post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-line pt-6">
              <Tag className="mr-1 h-4 w-4 text-ink-faint" />
              {post.tags.map(({ tag }) => (
                <Link key={tag.slug} href={`/tags/${tag.slug}`} className="rounded-full border border-line bg-paper-raised px-3.5 py-1.5 text-xs text-ink-soft transition-colors hover:border-accent hover:text-accent">
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-line bg-paper-raised p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-serif text-lg font-bold text-ink">读到这里，有什么想法？</p>
                <p className="mt-1 text-sm text-ink-soft">喜欢或收藏这篇文章，也可以翻到下方参与讨论。</p>
              </div>
            </div>
            <div className="mt-5 border-t border-line/80 pt-5">
                <PostActions postId={post.id} postSlug={post.slug} initialLiked={Boolean(liked)} initialLikes={likeCount} initialBookmarked={Boolean(bookmarked)} />
              <p className="mt-3 text-xs text-ink-faint">{bookmarkCount} 人收藏了这篇文章</p>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-line bg-paper-deep/50 p-6 sm:p-7">
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-lg font-semibold text-accent">
                {initials(post.author.name)}
              </span>
              <div className="min-w-0">
                <p className="eyebrow">Written by</p>
                <p className="mt-1.5 font-serif text-xl font-bold text-ink">{post.author.name}</p>
                <p className="mt-2 text-sm leading-7 text-ink-soft">
                  {post.author.bio || "独立开发者，写代码也写生活。在这里记录思考、折腾与作品。"}
                </p>
                <Link href="/about" className="link-underline mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  了解更多 <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14">
            <CommentSection
              postId={post.id}
              postSlug={post.slug}
              comments={commentViews}
              currentUser={user ? { id: user.id, name: user.name, role: user.role } : null}
            />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-line bg-paper-deep/40 py-14 sm:py-16">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Continue reading</p>
                <h2 id="related-title" className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink">相关文章</h2>
              </div>
              <Link href="/blog" className="link-underline shrink-0 text-sm font-semibold text-ink hover:text-accent">全部文章 →</Link>
            </div>
            <div className="mt-9 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <PostCard key={item.id} post={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}