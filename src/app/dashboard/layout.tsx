import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "管理后台", template: "%s · 管理后台" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [pendingComments, pendingReports] = await Promise.all([
    prisma.comment.count({ where: { status: "PENDING" } }),
    prisma.commentReport.count({ where: { status: "PENDING" } }),
  ]);

  return (
    <div className="wrap py-8 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 hidden items-center gap-3 rounded-xl border border-line bg-paper-raised px-3.5 py-3 lg:flex">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft font-serif text-sm font-bold text-accent">
              {user.image ? (
                <Image src={user.image} alt={`${user.name}的头像`} fill sizes="36px" className="object-cover" />
              ) : (
                initials(user.name)
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
              <span className="block text-[0.7rem] tracking-[0.08em] text-ink-faint">站点管理员</span>
            </span>
          </div>
          <DashboardNav pendingComments={pendingComments} pendingReports={pendingReports} />
          <Link href="/" className="mt-3 hidden items-center gap-1.5 px-3.5 text-xs font-medium text-ink-soft transition-colors hover:text-accent lg:inline-flex">
            <ArrowUpRight className="h-3.5 w-3.5" /> 返回前台
          </Link>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}