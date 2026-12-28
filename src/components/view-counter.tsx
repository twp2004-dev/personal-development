"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";

// 文章阅读量：进入详情页后上报一次，服务端原子自增后返回最新数值。
export function ViewCounter({ postId, initialCount }: { postId: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    fetch(`/api/posts/${postId}/view`, { method: "POST", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { viewCount?: number } | null) => {
        if (data && typeof data.viewCount === "number") setCount(data.viewCount);
      })
      .catch(() => {
        // 统计失败不影响文章阅读
      });
  }, [postId]);

  return (
    <span className="inline-flex items-center gap-1.5 text-[0.8rem] text-ink-soft" title="本文阅读量">
      <Eye className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
      <span>{count} 次阅读</span>
    </span>
  );
}
