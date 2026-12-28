"use client";

import { useState, useTransition } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { toggleLikeAction } from "@/app/actions/interactions";
import { cn } from "@/lib/utils";

export function ProjectLikeButton({ projectId, initialLiked, initialLikes }: { projectId: string; initialLiked: boolean; initialLikes: number }) {
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    setMessage("");
    startTransition(async () => {
      const res = await toggleLikeAction("PROJECT", projectId);
      if (res.ok) {
        setLiked(res.active);
        setLikes(res.count ?? likes);
      } else {
        setMessage(res.error);
      }
    });
  };

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={liked}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-all duration-200 disabled:opacity-60",
          liked ? "border-accent bg-accent text-accent-ink" : "border-line bg-paper-raised text-ink hover:border-accent hover:text-accent",
        )}
      >
        {pending ? <LoaderCircle className="h-4 w-4 spin" /> : <Heart className={cn("h-4 w-4", liked && "fill-current")} />}
        {liked ? "已喜欢" : "喜欢这个项目"}
        <span className={cn("rounded-full px-2 py-0.5 text-xs", liked ? "bg-accent-ink/15" : "bg-paper-deep")}>{likes}</span>
      </button>
      {message && <p role="status" className="mt-2.5 text-sm text-accent">{message}</p>}
    </div>
  );
}
