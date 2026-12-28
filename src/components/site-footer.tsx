import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { BrandMark } from "@/components/brand-mark";
import type { SiteSettings } from "@/lib/settings";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="wrap py-14 sm:py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="shadow-[3px_3px_0_0_var(--paper)]" />
              <span className="font-serif text-2xl font-bold tracking-tight">{settings.siteName}</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-7 text-paper/65">{settings.siteDescription}</p>
            {settings.email && (
              <a
                href={`mailto:${settings.email}`}
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-paper/90 transition-colors hover:text-accent"
              >
                <Mail className="h-4 w-4" />
                {settings.email}
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-paper/40">浏览</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link href="/" className="text-paper/75 transition-colors hover:text-paper">首页</Link></li>
                <li><Link href="/blog" className="text-paper/75 transition-colors hover:text-paper">全部文章</Link></li>
                <li><Link href="/projects" className="text-paper/75 transition-colors hover:text-paper">项目作品</Link></li>
                <li><Link href="/search" className="text-paper/75 transition-colors hover:text-paper">站内搜索</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-paper/40">关于</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link href="/about" className="text-paper/75 transition-colors hover:text-paper">关于我</Link></li>
                <li><Link href="/register" className="text-paper/75 transition-colors hover:text-paper">加入社区</Link></li>
                <li><Link href="/profile" className="text-paper/75 transition-colors hover:text-paper">个人中心</Link></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-paper/40">保持联络</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {settings.githubUrl && (
                  <li>
                    <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-paper/75 transition-colors hover:text-paper">
                      <GithubIcon className="h-4 w-4" /> GitHub
                    </a>
                  </li>
                )}
                {settings.twitterUrl && (
                  <li>
                    <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-paper/75 transition-colors hover:text-paper">
                      <ArrowUpRight className="h-4 w-4" /> 社交主页
                    </a>
                  </li>
                )}
                <li>
                  <Link href="/about" className="inline-flex items-center gap-2 text-paper/75 transition-colors hover:text-paper">
                    <ArrowUpRight className="h-4 w-4" /> 更多介绍
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-paper/12 pt-6 text-xs text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>{settings.footerText}</p>
          <p className="tracking-[0.12em]">Built with Next.js · Prisma · PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
