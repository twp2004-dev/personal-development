import type { ReactNode } from "react";
import Link from "next/link";
import { Bookmark, Check, Heart, MessageCircle } from "lucide-react";
import { BrandMark, BrandName } from "@/components/brand-mark";
import { getSiteSettings } from "@/lib/settings";

export async function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { siteName } = await getSiteSettings();
  return (
    <div className="wrap py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-paper-raised shadow-[var(--shadow-soft)] lg:grid-cols-[0.82fr_1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line/70 bg-accent-soft/60 p-10 text-ink lg:flex">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0 opacity-70" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-paper-raised/70 blur-2xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-paper-raised/60 blur-2xl" />
          <Link href="/" className="relative inline-flex items-center gap-3">
            <BrandMark />
            <BrandName name={siteName} className="text-lg text-ink" />
          </Link>
          <div className="relative">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-accent">A quiet corner of the web</p>
            <p className="mt-5 font-serif text-[2rem] font-bold leading-[1.35] tracking-tight text-ink">
              写代码，
              <br />
              也写生活。
            </p>
            <p className="mt-5 max-w-xs text-sm leading-7 text-ink-soft">
              这里是一个独立开发者的公开笔记与作品集。注册后，你可以参与每一篇文章的讨论。
            </p>
            <ul className="mt-8 space-y-3.5 border-t border-accent/15 pt-6 text-sm text-ink-soft">
              <li className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-paper-raised/80 text-accent"><MessageCircle className="h-3.5 w-3.5" /></span> 发表评论，参与讨论</li>
              <li className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-paper-raised/80 text-accent"><Heart className="h-3.5 w-3.5" /></span> 喜欢文章与项目</li>
              <li className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-paper-raised/80 text-accent"><Bookmark className="h-3.5 w-3.5" /></span> 收藏文章，随时回看</li>
            </ul>
          </div>
          <p className="relative flex items-center gap-2 text-xs text-ink-faint"><Check className="h-3.5 w-3.5 text-accent" /> 账号仅用于本站互动，不开放自由投稿</p>
        </aside>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <BrandName name={siteName} className="text-lg text-ink" />
            </Link>
          </div>
          <p className="eyebrow">Account · 账号</p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2.5 text-sm leading-7 text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-7 border-t border-line pt-6 text-sm text-ink-soft">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
