"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

export default function GlobalRouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap flex min-h-[62vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/25 bg-accent-soft text-accent">
        <TriangleAlert className="h-7 w-7" />
      </span>
      <p className="eyebrow mt-6">Something went wrong</p>
      <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">页面出了点小状况。</h1>
      <p className="mt-3 max-w-md text-[0.95rem] leading-8 text-ink-soft">
        服务器在加载这个页面时遇到了问题。可以重试一次；如果仍然失败，请稍后再来。
        {error.digest && <span className="mt-2 block text-xs text-ink-faint">错误编号：{error.digest}</span>}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="glass-btn inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover">
          <RotateCcw className="h-4 w-4" /> 重新加载
        </button>
        <Link href="/" className="glass-btn inline-flex h-11 items-center rounded-full border border-line bg-paper-raised/60 px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent">返回首页</Link>
      </div>
    </div>
  );
}