import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/ui/feedback";
import { RoleForm } from "@/components/dashboard/role-form";
import { buttonClasses } from "@/components/ui/button";
import { cn, firstParam, formatDate, initials, pageRange, parsePage } from "@/lib/utils";

export const metadata: Metadata = { title: "用户管理" };

const PAGE_SIZE = 12;

export default async function DashboardUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, current] = await Promise.all([searchParams, requireAdmin()]);
  const q = (firstParam(sp.q) ?? "").trim().slice(0, 80);
  const roleParam = firstParam(sp.role) ?? "";
  const role = roleParam === "ADMIN" || roleParam === "USER" ? roleParam : "";

  const where = {
    ...(role ? { role: role as "ADMIN" | "USER" } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }] } : {}),
  };
  const [count, totalUsers, adminCount] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
  ]);
  const range = pageRange(count, parsePage(firstParam(sp.page)), PAGE_SIZE);
  const users = await prisma.user.findMany({
    where,
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    skip: range.skip,
    take: PAGE_SIZE,
    select: {
      id: true, name: true, email: true, role: true, bio: true, createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });

  const tabHref = (target: string) => {
    const search = new URLSearchParams();
    if (target) search.set("role", target);
    if (q) search.set("q", q);
    const qs = search.toString();
    return qs ? `/dashboard/users?${qs}` : "/dashboard/users";
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Users · 成员</p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">用户管理</h1>
        <p className="mt-2 text-sm text-ink-soft">共 {totalUsers} 位注册用户，其中管理员 {adminCount} 位。</p>
      </header>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-paper-raised p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[{ value: "", label: "全部成员" }, { value: "ADMIN", label: "管理员" }, { value: "USER", label: "普通用户" }].map((tab) => (
            <Link key={tab.value || "all"} href={tabHref(tab.value)} className={cn("rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors", role === tab.value ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent")}>{tab.label}</Link>
          ))}
        </div>
        <form method="get" action="/dashboard/users" className="flex items-center gap-2">
          {role && <input type="hidden" name="role" value={role} />}
          <label htmlFor="user-search" className="sr-only">搜索昵称或邮箱</label>
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
            <input id="user-search" name="q" defaultValue={q} placeholder="搜索昵称或邮箱…" maxLength={80} className="field-input !py-2 !pl-8 !text-sm" />
          </div>
          <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>搜索</button>
        </form>
      </div>

      {users.length === 0 ? (
        <EmptyState icon={<Users className="h-5 w-5" />} title="没有找到匹配的用户" description="换一个关键词或清除筛选条件试试。" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-paper-raised">
          <ul className="divide-y divide-line/80">
            {users.map((user) => {
              const isSelf = user.id === current.id;
              return (
                <li key={user.id} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-sm font-semibold text-accent">{initials(user.name)}</span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                        <span className="truncate">{user.name}</span>
                        {user.role === "ADMIN" && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[0.64rem] font-semibold text-accent">管理员</span>}
                        {isSelf && <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[0.64rem] font-semibold text-forest">我自己</span>}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-ink-faint">{user.email}</p>
                      <p className="mt-1 text-[0.72rem] text-ink-faint">加入于 {formatDate(user.createdAt)} · {user._count.posts} 篇文章 · {user._count.comments} 条评论</p>
                    </div>
                  </div>
                  <div className="sm:w-64 sm:shrink-0">
                    <RoleForm userId={user.id} role={user.role} isSelf={isSelf} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Pagination page={range.page} totalPages={range.totalPages} total={range.total} basePath="/dashboard/users" query={{ q: q || undefined, role: role || undefined }} />
    </div>
  );
}