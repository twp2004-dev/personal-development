"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { LayoutDashboard, LogOut, Menu, Moon, Search, Sun, UserRound, X } from "lucide-react";
import { BrandMark, BrandName } from "@/components/brand-mark";
import { buttonClasses } from "@/components/ui/button";
import { cn, initials } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";

type HeaderUser = { id: string; name: string; email: string; role: "USER" | "ADMIN" } | null;

const NAV = [
  { href: "/", label: "首页" },
  { href: "/blog", label: "文章" },
  { href: "/projects", label: "项目" },
  { href: "/about", label: "关于" },
];

const emptySubscribe = () => () => {};

export function SiteHeader({ user, siteName }: { user: HeaderUser; siteName: string }) {
  const pathname = usePathname();
  // 以“打开时所在的路径”记录菜单状态：路由变化后自动视为关闭，无需在 effect 里 setState。
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${siteName} 首页`}>
          <BrandMark className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          <span className="flex flex-col leading-none">
            <BrandName name={siteName} className="text-[1.32rem] text-ink" />
            <span className="mt-1.5 flex items-center gap-1 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              <span aria-hidden="true" className="text-accent">&gt;_</span>
              <span>starfruit<span className="mx-0.5 opacity-50">/</span>coding</span>
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="主导航">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative px-4 py-2 text-[0.92rem] font-medium transition-colors",
                isActive(item.href) ? "text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute -bottom-0.5 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-accent transition-all duration-300",
                  isActive(item.href) ? "w-5 opacity-100" : "w-0 opacity-0",
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/search"
            aria-label="搜索"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={mounted && resolvedTheme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} />
            ) : (
              <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />
            )}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {user.role === "ADMIN" && (
                <Link href="/dashboard" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden xl:inline">后台</span>
                </Link>
              )}
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm font-medium text-ink transition-colors hover:border-line-strong"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest text-xs font-semibold text-paper">
                  {initials(user.name)}
                </span>
                <span className="max-w-[6.5rem] truncate">{user.name}</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  aria-label="退出登录"
                  title="退出登录"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-accent"
                >
                  <LogOut className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>
              </form>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                登录
              </Link>
              <Link href="/register" className={buttonClasses({ variant: "primary", size: "sm" })}>
                加入社区
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpenAt(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "关闭菜单" : "打开菜单"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-paper lg:hidden">
          <div className="wrap py-5">
            <nav className="flex flex-col" aria-label="移动端导航">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenAt(null)}
                  className={cn(
                    "flex items-center justify-between border-b border-line/70 py-3.5 font-serif text-xl",
                    isActive(item.href) ? "text-accent" : "text-ink",
                  )}
                >
                  {item.label}
                  <span className="font-sans text-[0.68rem] tracking-[0.2em] text-ink-faint">
                    {String(NAV.indexOf(item) + 1).padStart(2, "0")}
                  </span>
                </Link>
              ))}
            </nav>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {user ? (
                <>
                  <Link href="/profile" className={buttonClasses({ variant: "secondary", size: "md" })} onClick={() => setOpenAt(null)}>
                    <UserRound className="h-4 w-4" />
                    个人中心
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link href="/dashboard" className={buttonClasses({ variant: "outline", size: "md" })} onClick={() => setOpenAt(null)}>
                      <LayoutDashboard className="h-4 w-4" />
                      管理后台
                    </Link>
                  )}
                  <form action={logoutAction}>
                    <button type="submit" className={buttonClasses({ variant: "ghost", size: "md" })}>
                      <LogOut className="h-4 w-4" />
                      退出登录
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className={buttonClasses({ variant: "outline", size: "md" })} onClick={() => setOpenAt(null)}>
                    登录
                  </Link>
                  <Link href="/register" className={buttonClasses({ variant: "primary", size: "md" })} onClick={() => setOpenAt(null)}>
                    加入社区
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
