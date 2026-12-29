import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

export const POST_COVERS = ["/covers/paper.svg", "/covers/grid.svg", "/covers/orbit.svg", "/covers/terminal.svg", "/covers/book.svg", "/covers/default.svg"];

export type PostCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  publishedAt: Date | null;
  readingTime: number;
  category: { name: string; slug: string } | null;
  tags: { tag: { name: string; slug: string } }[];
};

export function PostCard({ post, index = 0, priority = false }: { post: PostCardData; index?: number; priority?: boolean }) {
  const cover = post.coverImage || POST_COVERS[index % POST_COVERS.length];
  return (
    <article className={cn("group card-lift reveal flex flex-col", index === 1 && "reveal-1", index === 2 && "reveal-2")}>
      <Link
        href={`/blog/${post.slug}`}
        aria-label={post.title}
        className="cover-zoom relative block aspect-[16/10] overflow-hidden rounded-xl border border-line bg-paper-deep"
      >
        <Image
          src={cover}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        {post.category && (
          <span className="absolute left-3.5 top-3.5 rounded-full border border-line bg-paper-raised/90 px-3 py-1 text-[0.7rem] font-semibold tracking-[0.06em] text-accent shadow-[0_2px_10px_-6px_rgba(21,65,116,0.45)] backdrop-blur-sm">
            {post.category.name}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center gap-2.5 text-[0.72rem] tracking-[0.04em] text-ink-faint">
          <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}>{formatDate(post.publishedAt, "short")}</time>
          <span aria-hidden="true" className="h-0.5 w-0.5 rounded-full bg-ink-faint" />
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> {post.readingTime} 分钟阅读
          </span>
        </div>
        <h3 className="mt-2.5 font-serif text-[1.32rem] font-bold leading-snug tracking-tight text-ink">
          <Link href={`/blog/${post.slug}`} className="bg-[linear-gradient(var(--accent),var(--accent))] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat transition-[background-size,color] duration-500 group-hover:bg-[length:100%_1.5px] group-hover:text-accent">
            {post.title}
          </Link>
        </h3>
        <p className="mb-4 mt-2.5 line-clamp-2 text-[0.9rem] leading-7 text-ink-soft">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/80 pt-3.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] text-ink-faint">
            {post.tags.slice(0, 3).map(({ tag }) => (
              <span key={tag.slug} className="whitespace-nowrap">#{tag.name}</span>
            ))}
          </div>
          <Link href={`/blog/${post.slug}`} className="inline-flex shrink-0 items-center gap-1 text-[0.78rem] font-semibold text-ink transition-colors hover:text-accent" aria-label={`阅读《${post.title}》`}>
            阅读全文
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
