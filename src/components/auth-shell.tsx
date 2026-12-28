import type { ReactNode } from "react";
import Link from "next/link";
import { Bookmark, Check, Heart, MessageCircle } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export function AuthShell({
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
  return (
    <div className="wrap py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-paper-raised shadow-[0_30px_80px_-50px_rgba(27,26,23,0.45)] lg:grid-cols-[0.82fr_1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-paper lg:flex">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-10 select-none font-serif text-[19rem] font-black leading-none text-paper/[0.055]">墨</div>
          <Link href="/" className="relative inline-flex items-center gap-3">
            <BrandMark />
            <span className="font-serif text-lg font-bold tracking-tight">墨与码</span>
          </Link>
          <div className="relative">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-paper/45">A quiet corner of the web</p>
            <p className="mt-5 font-serif text-[2rem] font-bold leading-[1.35] tracking-tight">
              写代码，
              <br />
              也写生活。
            </p>
            <p className="mt-5 max-w-xs text-sm leading-7 text-paper/60">
              这里是一个独立开发者的公开笔记与作品集。注册后，你可以参与每一篇文章的讨论。
            </p>
            <ul className="mt-8 space-y-3.5 border-t border-paper/15 pt-6 text-sm text-paper/70">
              <li className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-accent" /> 发表评论，参与讨论</li>
              <li className="flex items-center gap-3"><Heart className="h-4 w-4 text-accent" /> 喜欢文章与项目</li>
              <li className="flex items-center gap-3"><Bookmark className="h-4 w-4 text-accent" /> 收藏文章，随时回看</li>
            </ul>
          </div>
          <p className="relative flex items-center gap-2 text-xs text-paper/40"><Check className="h-3.5 w-3.5" /> 账号仅用于本站互动，不开放自由投稿</p>
        </aside>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-serif text-lg font-bold text-ink">墨与码</span>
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

const inputClass = "field-input";

export { inputClass };
