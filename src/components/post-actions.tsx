"use client";

import { useState, useTransition } from "react";
import { Bookmark, Heart, LoaderCircle } from "lucide-react";
import { toggleBookmarkAction, toggleLikeAction } from "@/app/actions/interactions";
import { cn } from "@/lib/utils";

export function PostActions({
  postId,
  postSlug,
  initialLiked,
  initialLikes,
  initialBookmarked,
}: {
  postId: string;
  initialLiked: boolean;
  initialLikes: number;
  initialBookmarked: boolean;
  postSlug: string;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [message, setMessage] = useState("");
  const [likePending, startLike] = useTransition();
  const [bookmarkPending, startBookmark] = useTransition();

  const onLike = () => {
    setMessage("");
    startLike(async () => {
      const res = await toggleLikeAction("POST", postId);
      if (res.ok) {
        setLiked(res.active);
        setLikes(res.count ?? likes);
      } else {
        setMessage(res.error);
      }
    });
  };

  const onBookmark = () => {
    setMessage("");
    startBookmark(async () => {
      const res = await toggleBookmarkAction(postId);
      if (res.ok) {
        setBookmarked(res.active);
      } else {
        setMessage(res.error);
      }
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onLike}
          disabled={likePending}
          aria-pressed={liked}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-all duration-200 disabled:opacity-60",
            liked ? "border-accent bg-accent text-accent-ink" : "border-line bg-paper-raised text-ink hover:border-accent hover:text-accent",
          )}
        >
          {likePending ? <LoaderCircle className="h-4 w-4 spin" /> : <Heart className={cn("h-4 w-4", liked && "fill-current")} />}
          {liked ? "已喜欢" : "喜欢"}
          <span className={cn("rounded-full px-2 py-0.5 text-xs", liked ? "bg-accent-ink/15" : "bg-paper-deep")}>{likes}</span>
        </button>
        <button
          type="button"
          onClick={onBookmark}
          disabled={bookmarkPending}
          aria-pressed={bookmarked}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-all duration-200 disabled:opacity-60",
            bookmarked ? "border-forest bg-forest text-paper" : "border-line bg-paper-raised text-ink hover:border-forest hover:text-forest",
          )}
        >
          {bookmarkPending ? <LoaderCircle className="h-4 w-4 spin" /> : <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current")} />}
          {bookmarked ? "已收藏" : "收藏文章"}
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2.5 text-sm text-accent">
          {message}
          {message.includes("登录") && (
            <a href={`/login?next=${encodeURIComponent(`/blog/${postSlug}#comments`)}`} className="ml-2 underline underline-offset-2 hover:text-accent-hover">去登录 →</a>
          )}
        </p>
      )}
    </div>
  );
}
