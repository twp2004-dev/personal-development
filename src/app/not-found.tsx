import Link from "next/link";
import { ArrowLeft, Compass, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[62vh] flex-col items-center justify-center py-20 text-center">
      <div className="relative">
        <p aria-hidden="true" className="select-none font-serif text-[7.5rem] font-black leading-none tracking-tighter text-ink/[0.07] sm:text-[11rem]">404</p>
        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-line bg-paper-raised text-accent shadow-sm">
          <FileQuestion className="h-7 w-7" />
        </span>
      </div>
      <p className="eyebrow mt-3">Page not found</p>
      <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">这一页，走丢了。</h1>
      <p className="mt-3 max-w-md text-[0.95rem] leading-8 text-ink-soft">
        你访问的地址可能已被移动、删除，或者从未存在。也许它只是一篇尚未公开的草稿。
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="glass-btn inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover"><ArrowLeft className="h-4 w-4" /> 返回首页</Link>
        <Link href="/blog" className="glass-btn inline-flex h-11 items-center gap-2 rounded-full border border-line bg-paper-raised/60 px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"><Compass className="h-4 w-4" /> 去读文章</Link>
      </div>
    </div>
  );
}