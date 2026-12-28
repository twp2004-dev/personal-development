import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Code2, FolderGit2, Mail, MapPin, PenLine, Users } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";
import { isSafeHttpUrl, initials } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "关于",
  description: "关于本站与作者：写代码，也写生活。",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, postCount, projectCount, readerCount] = await Promise.all([
    getSiteSettings(),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count(),
  ]);

  const paragraphs = settings.aboutContent
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const email = settings.email?.trim();
  const github = isSafeHttpUrl(settings.githubUrl) ? settings.githubUrl : null;
  const twitter = isSafeHttpUrl(settings.twitterUrl) ? settings.twitterUrl : null;

  const stats = [
    { icon: BookOpen, label: "已发布文章", value: postCount, unit: "篇" },
    { icon: FolderGit2, label: "公开项目", value: projectCount, unit: "个" },
    { icon: Users, label: "社区读者", value: readerCount, unit: "位" },
  ];

  return (
    <div>
      <section className="border-b border-line">
        <div className="wrap grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">About · 关于</p>
            <h1 className="mt-5 text-balance font-serif text-[2.5rem] font-bold leading-[1.18] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              {settings.authorName}
            </h1>
            <p className="mt-5 font-serif text-xl leading-9 text-ink-soft sm:text-2xl">
              {settings.authorBio}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-faint">
              {settings.authorLocation && (
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {settings.authorLocation}</span>
              )}
              {email && (
                <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"><Mail className="h-4 w-4" /> {email}</a>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/blog" className={buttonClasses({ size: "md" })}>读读文章 <ArrowUpRight className="h-4 w-4" /></Link>
              <Link href="/projects" className={buttonClasses({ variant: "outline", size: "md" })}>看看作品</Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div aria-hidden="true" className="absolute -left-3 -top-3 h-full w-full rounded-3xl border border-line bg-paper-deep" />
            <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-ink p-8 text-paper">
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-14 -right-4 select-none font-mono text-[10rem] font-black leading-none tracking-[-0.16em] text-paper/[0.07]">&lt;/&gt;</div>
              <div className="relative flex items-center justify-between">
                <span className="font-serif text-5xl font-bold tracking-tight">{initials(settings.authorName)}</span>
                <span className="rounded-full border border-paper/20 px-3 py-1 text-[0.68rem] tracking-[0.12em] text-paper/60">个人博客</span>
              </div>
              <div className="relative mt-16 border-t border-paper/15 pt-5">
                <p className="font-serif text-2xl font-bold leading-snug">{settings.authorName}</p>
                <p className="mt-1.5 text-sm text-paper/60">{settings.authorBio}</p>
                <p className="mt-5 text-[0.68rem] uppercase tracking-[0.2em] text-paper/40">{settings.siteName} · EST. 2026</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="max-w-3xl">
            <p className="eyebrow">Story · 我的故事</p>
            <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">在代码与生活之间</h2>
            <div className="mt-7 space-y-5 text-[1rem] leading-9 text-ink-soft">
              {paragraphs.length > 0 ? (
                paragraphs.map((p, i) => (
                  <p key={i} className="whitespace-pre-line">{p}</p>
                ))
              ) : (
                <p>这里记录一个独立开发者的思考与作品。</p>
              )}
            </div>

            <div className="mt-11 flex flex-wrap gap-3">
              {email && (
                <a href={`mailto:${email}`} className={buttonClasses({ variant: "secondary" })}><Mail className="h-4 w-4" /> 联系我</a>
              )}
              {github && (
                <a href={github} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline" })}><GithubIcon className="h-4 w-4" /> GitHub <ArrowUpRight className="h-3.5 w-3.5" /></a>
              )}
              {twitter && (
                <a href={twitter} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline" })}>社交主页 <ArrowUpRight className="h-3.5 w-3.5" /></a>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-paper-raised p-6">
              <p className="eyebrow">This site · 这个站</p>
              <p className="mt-3 font-serif text-xl font-bold leading-snug text-ink">{settings.siteName}</p>
              <p className="mt-2 text-sm leading-7 text-ink-soft">{settings.siteDescription}</p>
              <dl className="mt-6 divide-y divide-line border-t border-line">
                {stats.map(({ icon: Icon, label, value, unit }) => (
                  <div key={label} className="flex items-center justify-between py-3.5">
                    <dt className="inline-flex items-center gap-2 text-sm text-ink-soft"><Icon className="h-4 w-4 text-ink-faint" /> {label}</dt>
                    <dd className="font-serif text-xl font-bold text-ink">{value}<span className="ml-1 font-sans text-xs font-normal text-ink-faint">{unit}</span></dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl border border-accent/20 bg-accent-soft/60 p-6">
              <p className="inline-flex items-center gap-2 font-serif text-lg font-bold text-ink"><PenLine className="h-4 w-4 text-accent" /> 关于这个博客</p>
              <p className="mt-2.5 text-sm leading-7 text-ink-soft">
                一个人创作，所有人公开浏览，注册用户可以评论、喜欢和收藏。这里不开放自由投稿，但欢迎每一位读者在文章下认真交流。
              </p>
              <Link href="/blog" className="link-underline mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">开始阅读 <ArrowUpRight className="h-3.5 w-3.5" /></Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-line bg-paper-deep/40">
        <div className="wrap grid gap-6 py-12 sm:grid-cols-3">
          {[
            { icon: Code2, title: "动手做出来", text: "比起空谈，更相信可运行的原型和持续迭代。" },
            { icon: PenLine, title: "写下来才算想清楚", text: "写作是整理思路的方式，也是与自己对话的过程。" },
            { icon: Users, title: "开放地交流", text: "欢迎不同的观点和认真的讨论，让想法被检验。" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-paper-raised text-accent"><Icon className="h-4 w-4" /></span>
              <div>
                <h3 className="font-serif text-lg font-bold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-7 text-ink-soft">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
