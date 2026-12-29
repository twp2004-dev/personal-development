import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Eye, Heart, MessageSquare } from "lucide-react";
import { POST_COVERS } from "@/components/post-card";
import { formatDate, initials } from "@/lib/utils";

export type PostRowData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  publishedAt: Date | null;
  readingTime: number;
  viewCount?: number;
  category: { name: string; slug: string } | null;
  tags?: { tag: { name: string; slug: string } }[];
  author?: { name: string; image?: string | null } | null;
  _count?: { comments?: number; likes?: number };
};

/** CSDN 风格的文章行：主标题、简介在左，封面图在右，一行一条；移动端右侧保留小缩略图。 */
export function PostRow({ post, index = 0, priority = false }: { post: PostRowData; index?: number; priority?: boolean }) {
  const cover = post.coverImage || POST_COVERS[index % POST_COVERS.length];
  const href = `/blog/${post.slug}`;
  return (
    <article className="glass group relative flex gap-3 rounded-[18px] p-4 transition-transform duration-300 hover:-translate-y-0.5 sm:gap-6 sm:p-5">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.76rem] text-ink-soft">
          {post.author && (
            <span className="inline-flex items-center gap-1.5">
              <span className="relative inline-flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-[0.58rem] font-bold text-accent">
                {post.author.image ? (
                  <Image src={post.author.image} alt="" fill sizes="20px" className="object-cover" />
                ) : (
                  initials(post.author.name)
                )}
              </span>
              <span className="font-medium text-ink">{post.author.name}</span>
            </span>
          )}
          {post.category && (
            <Link href={`/categories/${post.category.slug}`} className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[0.72rem] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-ink">
              {post.category.name}
            </Link>
          )}
        </div>
        <h2 className="mt-2 font-serif text-[1.08rem] font-semibold leading-snug text-ink sm:text-[1.28rem]">
          <Link href={href} className="transition-colors line-clamp-2 hover:text-accent">
            {post.title}
          </Link>
        </h2>
        <p className="mt-2 line-clamp-2 text-[0.86rem] leading-6 text-ink-soft sm:text-[0.92rem] sm:leading-7">{post.excerpt}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-3 text-[0.74rem] text-ink-faint">
          <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}>{formatDate(post.publishedAt, "short")}</time>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {post.readingTime} 分钟</span>
          <span className="inline-flex items-center gap-1" title="阅读量"><Eye className="h-3.5 w-3.5" aria-hidden="true" /> {post.viewCount ?? 0}</span>
          <span className="inline-flex items-center gap-1" title="评论数"><MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> {post._count?.comments ?? 0}</span>
          <span className="inline-flex items-center gap-1" title="点赞数"><Heart className="h-3.5 w-3.5" aria-hidden="true" /> {post._count?.likes ?? 0}</span>
          <Link href={href} aria-label={`阅读《${post.title}》`} className="glass-btn ml-auto hidden h-8 shrink-0 items-center gap-1 rounded-[12px] px-3 text-[0.76rem] font-semibold text-accent sm:inline-flex">
            阅读全文 <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <Link href={href} tabIndex={-1} aria-hidden="true" className="cover-zoom relative block h-[5.25rem] w-[7.25rem] flex-none self-start overflow-hidden rounded-xl border border-glass-border/70 bg-paper-deep sm:h-[9rem] sm:w-[14.5rem] md:h-[10rem] md:w-[16.5rem]">
        <Image
          src={cover}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 768px) 264px, (min-width: 640px) 232px, 116px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </Link>
    </article>
  );
}
