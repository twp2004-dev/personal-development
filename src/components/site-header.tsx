"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, LayoutDashboard, LogOut, Moon, PenLine, Search, Sun, UserRound } from "lucide-react";
import Image from "next/image";
import { BrandMark, BrandName } from "@/components/brand-mark";
import { cn, initials } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";

type HeaderUser = { id: string; name: string; email: string; role: "USER" | "ADMIN"; image?: string | null } | null;

const NAV = [
  { href: "/", label: "首页", desc: "最新文章与推荐" },
  { href: "/blog", label: "文章", desc: "工程实践与想法" },
  { href: "/projects", label: "项目", desc: "做出来的作品" },
  { href: "/about", label: "关于", desc: "认识作者与本站" },
];

const emptySubscribe = () => () => {};

export function SiteHeader({ user, siteName }: { user: HeaderUser; siteName: string }) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  const activeIndex = NAV.findIndex((item) => isActive(item.href));
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <header className="site-header sticky top-0 z-50">
      <div
        className="c-web-navbar wrap"
        data-comp="web-navbar"
        style={{ "--nb-i": Math.max(activeIndex, 0) } as CSSProperties}
      >
        <div className="nb-bar">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${siteName} 首页`}>
            <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:h-10 sm:w-10" />
            <span className="flex flex-col leading-none">
              <BrandName name={siteName} className="text-[1.2rem] text-ink sm:text-[1.32rem]" />
              <span className="mt-1.5 flex items-center gap-1 font-mono text-[0.56rem] font-semibold uppercase tracking-[0.14em] text-ink-faint sm:text-[0.6rem]">
                <span aria-hidden="true" className="text-accent">&gt;_</span>
                <span>starfruit<span className="mx-0.5 opacity-50">/</span>coding</span>
              </span>
            </span>
          </Link>

          <nav className="nb-nav hidden lg:grid" aria-label="主导航" data-active={activeIndex >= 0 ? "true" : "false"}>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn("nb-tab", isActive(item.href) && "is-on")}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
            <i className="nb-ind" aria-hidden="true" />
          </nav>

          <div className="nb-actions">
            <Link
              href="/search"
              aria-label="搜索"
              className="glass-btn inline-flex h-10 w-10 items-center justify-center rounded-[14px] text-ink-soft hover:text-accent"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={mounted && resolvedTheme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
              className="glass-btn inline-flex h-10 w-10 items-center justify-center rounded-[14px] text-ink-soft hover:text-accent"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              )}
            </button>

            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link href="/dashboard" className="nb-auth-btn hidden md:inline-flex">
                    <LayoutDashboard className="h-4 w-4" />
                    后台
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="glass-btn hidden items-center gap-1.5 rounded-[14px] py-1 pl-1 pr-2.5 text-[0.82rem] font-semibold text-ink md:inline-flex"
                >
                  <span className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-[0.68rem] font-bold text-accent-ink">
                    {user.image ? (
                      <Image src={user.image} alt="" fill sizes="28px" className="object-cover" />
                    ) : (
                      initials(user.name)
                    )}
                  </span>
                  <span className="max-w-[5.5rem] truncate">{user.name}</span>
                </Link>
                <form action={logoutAction} className="hidden md:block">
                  <button
                    type="submit"
                    aria-label="退出登录"
                    title="退出登录"
                    className="glass-btn inline-flex h-10 w-10 items-center justify-center rounded-[14px] text-ink-soft hover:text-accent"
                  >
                    <LogOut className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="glass-btn hidden h-9 items-center justify-center rounded-[14px] px-3.5 text-[0.86rem] font-semibold text-ink-soft hover:text-accent md:inline-flex"
                >
                  登录
                </Link>
                <Link href="/register" className="nb-cta hidden md:inline-flex">
                  加入社区
                </Link>
              </>
            )}

            <button
              type="button"
              className="nb-ham"
              aria-expanded="false"
              aria-controls="quick-nav"
              aria-label="打开菜单"
              title="快捷菜单"
            >
              <svg className="nb-ham-lines" viewBox="0 0 18 18" aria-hidden="true">
                <path className="l1" d="M3 5.5h12" />
                <path className="l2" d="M3 9h12" />
                <path className="l3" d="M3 12.5h12" />
              </svg>
            </button>
          </div>
        </div>

        {/* 快捷抽屉：展开/收起由根布局末尾的 IIFE 切换 .is-menu，静态 HTML 即为完整内容。 */}
        <div id="quick-nav" className="nb-drawer" role="region" aria-label="快捷导航">
          <div>
            <p className="nb-drawer-label">浏览站点</p>
            <div className="nb-ditems">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className={cn("nb-ditem", isActive(item.href) && "is-on")}>
                  <span>
                    {item.label}
                    <small>{item.desc}</small>
                  </span>
                  <ArrowUpRight className="nb-ditem-arrow" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="nb-side">
            <div>
              <p className="nb-drawer-label">快捷入口</p>
              <div className="nb-ditems">
                <Link href="/search" className="nb-ditem is-compact">
                  <Search aria-hidden="true" />
                  <span>站内搜索</span>
                  <small>文章与项目</small>
                </Link>
                {user ? (
                  <>
                    <Link href="/profile" className="nb-ditem is-compact">
                      <UserRound aria-hidden="true" />
                      <span>个人中心</span>
                      <small>收藏与评论</small>
                    </Link>
                    {user.role === "ADMIN" && (
                      <>
                        <Link href="/dashboard" className="nb-ditem is-compact">
                          <LayoutDashboard aria-hidden="true" />
                          <span>管理后台</span>
                          <small>写作与运营</small>
                        </Link>
                        <Link href="/dashboard/posts/new" className="nb-ditem is-compact">
                          <PenLine aria-hidden="true" />
                          <span>写新文章</span>
                          <small>开始创作</small>
                        </Link>
                      </>
                    )}
                  </>
                ) : (
                  <Link href="/about" className="nb-ditem is-compact">
                    <UserRound aria-hidden="true" />
                    <span>关于作者</span>
                    <small>认识本站</small>
                  </Link>
                )}
              </div>
            </div>
            <div className="nb-auth">
              {user ? (
                <form action={logoutAction}>
                  <button type="submit" className="nb-auth-btn">
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    退出登录
                  </button>
                </form>
              ) : (
                <>
                  <Link href="/login" className="nb-auth-btn">
                    登录
                  </Link>
                  <Link href="/register" className="nb-auth-btn is-primary">
                    加入社区
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
