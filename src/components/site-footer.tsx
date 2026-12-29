import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { BrandMark, BrandName } from "@/components/brand-mark";
import { QQIcon, WeChatIcon } from "@/components/social-icons";
import type { SiteSettings } from "@/lib/settings";

const CONTACT_CHANNELS = [
  { key: "wechat", label: "微信", href: "/contact/wechat", qr: "/contact/wechat-qr.png" },
  { key: "qq", label: "QQ", href: "/contact/qq", qr: "/contact/qq-qr.png" },
] as const;

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const emails = [settings.email, settings.emailSecondary].map((value) => value.trim()).filter(Boolean);  return (
    <footer className="mt-24 border-t border-line bg-paper-raised/85">
      <div className="wrap py-14 sm:py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark />
              <BrandName name={settings.siteName} className="text-2xl text-ink" />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-7 text-ink-soft">{settings.siteDescription}</p>
            {emails.length > 0 && (
              <ul className="mt-6 space-y-2.5">
                {emails.map((email) => (
                  <li key={email}>
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-2.5 text-sm font-medium text-ink transition-colors hover:text-accent"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-accent" />
                      <span className="break-all">{email}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ink-faint">浏览</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link href="/" className="text-ink-soft transition-colors hover:text-accent">首页</Link></li>
                <li><Link href="/blog" className="text-ink-soft transition-colors hover:text-accent">全部文章</Link></li>
                <li><Link href="/projects" className="text-ink-soft transition-colors hover:text-accent">项目作品</Link></li>
                <li><Link href="/search" className="text-ink-soft transition-colors hover:text-accent">站内搜索</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ink-faint">关于</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link href="/about" className="text-ink-soft transition-colors hover:text-accent">关于我</Link></li>
                <li><Link href="/register" className="text-ink-soft transition-colors hover:text-accent">加入社区</Link></li>
                <li><Link href="/profile" className="text-ink-soft transition-colors hover:text-accent">个人中心</Link></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ink-faint">保持联络</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {CONTACT_CHANNELS.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-label={`${item.label} · 查看二维码`}
                      title={`查看${item.label}二维码`}
                      className="group relative inline-flex items-center gap-2 rounded-lg text-ink-soft transition-colors hover:text-accent focus-visible:text-accent"
                    >
                      {item.key === "wechat" ? (
                        <WeChatIcon className="h-[18px] w-[18px] text-accent" />
                      ) : (
                        <QQIcon className="h-[18px] w-[18px] text-accent" />
                      )}
                      {item.label}
                      {/* 悬停或键盘聚焦时浮出二维码；底部 pb-3 作为鼠标从图标移入卡片的过渡区 */}
                      <span
                        data-qr-popover={item.key}
                        aria-hidden="true"
                        className="pointer-events-none invisible absolute bottom-full left-0 z-30 w-[192px] translate-y-2 pb-3 opacity-0 transition-[opacity,transform,visibility] duration-200 ease-out group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:pointer-events-auto group-focus-visible:visible group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none sm:left-1/2 sm:-translate-x-1/2"
                      >
                        <span className="block origin-bottom scale-95 rounded-2xl border border-line bg-white p-2.5 shadow-[0_22px_55px_-22px_rgba(24,62,106,0.45)] transition-transform duration-200 ease-out group-hover:scale-100 group-focus-visible:scale-100 motion-reduce:transition-none">
                          <Image
                            src={item.qr}
                            alt={`${item.label}二维码`}
                            width={168}
                            height={168}
                            className="h-[168px] w-[168px] rounded-[10px]"
                          />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
                {settings.githubUrl && (
                  <li>
                    <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-accent">
                      <GithubIcon className="h-4 w-4 text-accent" /> GitHub
                    </a>
                  </li>
                )}
                {settings.twitterUrl && (
                  <li>
                    <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-accent">
                      <ArrowUpRight className="h-4 w-4 text-accent" /> 社交主页
                    </a>
                  </li>
                )}
                <li>
                  <Link href="/about" className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-accent">
                    <ArrowUpRight className="h-4 w-4 text-accent" /> 更多介绍
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{settings.footerText}</p>
          <p className="tracking-[0.08em]">Built with Next.js · Prisma · PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
