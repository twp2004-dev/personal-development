"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Folder, LayoutDashboard, MessageSquare, Settings, Tags, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "概览", icon: LayoutDashboard, exact: true, badge: "pendingComments" as const },
  { href: "/dashboard/posts", label: "文章管理", icon: FileText },
  { href: "/dashboard/projects", label: "项目管理", icon: Folder },
  { href: "/dashboard/comments", label: "评论审核", icon: MessageSquare, badge: "pendingComments" as const },
  { href: "/dashboard/users", label: "用户管理", icon: Users },
  { href: "/dashboard/taxonomy", label: "分类与标签", icon: Tags },
  { href: "/dashboard/settings", label: "站点设置", icon: Settings },
];

export function DashboardNav({ pendingComments, pendingReports }: { pendingComments: number; pendingReports: number }) {
  const pathname = usePathname();
  const counts = { pendingComments, pendingReports };

  return (
    <nav aria-label="后台导航" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
        const badgeCount = item.badge ? counts[item.badge] : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-accent-soft font-semibold text-accent" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{item.label}</span>
            {badgeCount > 0 && (
              <span className={cn("ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[0.68rem] font-semibold", active ? "bg-paper-raised/80 text-accent" : "bg-accent-soft text-accent")}>
                {badgeCount}
              </span>
            )}
          </Link>
        );
      })}
      <div className="mt-2 hidden border-t border-line px-3 pt-3 text-[0.72rem] leading-6 text-ink-faint lg:block">
        待处理举报 <span className="font-semibold text-ink">{pendingReports}</span> 条
      </div>
    </nav>
  );
}