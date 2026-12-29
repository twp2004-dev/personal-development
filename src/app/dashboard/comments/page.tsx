import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Flag, MessageSquareText, Search } from "lucide-react";
import { prisma } from "@/lib/db";
import { deleteCommentAction, resolveReportAction, setCommentStatusAction } from "@/app/actions/admin";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/ui/feedback";
import { ConfirmSubmitButton } from "@/components/dashboard/confirm-submit-button";
import { SubmitButton } from "@/components/ui/submit-button";
import { buttonClasses } from "@/components/ui/button";
import { cn, firstParam, formatDateTime, initials, pageRange, parsePage, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "评论审核" };

const PAGE_SIZE = 10;
const COMMENT_STATUSES = ["PENDING", "APPROVED", "HIDDEN"] as const;
const STATUS_TEXT: Record<string, string> = { PENDING: "待审核", APPROVED: "已公开", HIDDEN: "已隐藏", RESOLVED: "已处理", DISMISSED: "已驳回" };
const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-accent-soft text-accent",
  APPROVED: "bg-forest/10 text-forest",
  HIDDEN: "bg-paper-deep text-ink-soft",
  RESOLVED: "bg-forest/10 text-forest",
  DISMISSED: "bg-paper-deep text-ink-soft",
};
const REASON_TEXT: Record<string, string> = { spam: "垃圾广告", abuse: "人身攻击或骚扰", offtopic: "偏离主题", other: "其他原因" };

export default async function DashboardCommentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = (firstParam(sp.q) ?? "").trim().slice(0, 80);
  const tabParam = firstParam(sp.tab) ?? "";
  const tab = tabParam === "reports" || (COMMENT_STATUSES as readonly string[]).includes(tabParam) ? tabParam : "";
  const isReports = tab === "reports";

  const [grouped, pendingReports] = await Promise.all([
    prisma.comment.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.commentReport.count({ where: { status: "PENDING" } }),
  ]);
  const counts: Record<string, number> = {};
  let allComments = 0;
  for (const row of grouped) {
    counts[row.status] = row._count._all;
    allComments += row._count._all;
  }

  const where = {
    ...(tab && !isReports ? { status: tab as (typeof COMMENT_STATUSES)[number] } : {}),
    ...(q ? { content: { contains: q, mode: "insensitive" as const } } : {}),
  };

  const count = isReports ? pendingReports : await prisma.comment.count({ where });
  const range = pageRange(count, parsePage(firstParam(sp.page)), PAGE_SIZE);

  const [comments, reports] = await Promise.all([
    isReports
      ? Promise.resolve([])
      : prisma.comment.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: range.skip,
          take: PAGE_SIZE,
          select: {
            id: true, content: true, status: true, createdAt: true,
            author: { select: { name: true, email: true } },
            post: { select: { title: true, slug: true } },
            _count: { select: { reports: { where: { status: "PENDING" } }, replies: true } },
          },
        }),
    isReports
      ? prisma.commentReport.findMany({
          where: { status: "PENDING" },
          orderBy: { createdAt: "desc" },
          skip: range.skip,
          take: PAGE_SIZE,
          select: {
            id: true, reason: true, detail: true, createdAt: true,
            reporter: { select: { name: true, email: true } },
            comment: { select: { id: true, content: true, status: true, author: { select: { name: true } }, post: { select: { title: true, slug: true } } } },
          },
        })
      : Promise.resolve([]),
  ]);

  const tabHref = (target: string) => {
    const search = new URLSearchParams();
    if (target) search.set("tab", target);
    if (q && target !== "reports") search.set("q", q);
    const qs = search.toString();
    return qs ? `/dashboard/comments?${qs}` : "/dashboard/comments";
  };

  const tabs = [
    { value: "", label: "全部", count: allComments },
    { value: "PENDING", label: "待审核", count: counts.PENDING ?? 0 },
    { value: "APPROVED", label: "已公开", count: counts.APPROVED ?? 0 },
    { value: "HIDDEN", label: "已隐藏", count: counts.HIDDEN ?? 0 },
    { value: "reports", label: "举报待处理", count: pendingReports },
  ];

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Comments · 评论</p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">评论审核</h1>
        <p className="mt-2 text-sm text-ink-soft">公开评论区只展示「已公开」的评论；待审核与已隐藏的评论仅作者本人和后台可见。</p>
      </header>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-paper-raised p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => (
            <Link key={item.value || "all"} href={tabHref(item.value)} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors", tab === item.value ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-accent-soft/60 hover:text-accent")}>
              {item.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[0.64rem]", tab === item.value ? "bg-paper-raised/80 text-accent" : "bg-accent-soft text-accent")}>{item.count}</span>
            </Link>
          ))}
        </div>
        {!isReports && (
          <form method="get" action="/dashboard/comments" className="flex items-center gap-2">
            {tab && <input type="hidden" name="tab" value={tab} />}
            <label htmlFor="comment-search" className="sr-only">搜索评论内容</label>
            <div className="relative flex-1 lg:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
              <input id="comment-search" name="q" defaultValue={q} placeholder="搜索评论内容…" maxLength={80} className="field-input !py-2 !pl-8 !text-sm" />
            </div>
            <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>搜索</button>
          </form>
        )}
      </div>

      {isReports ? (
        reports.length === 0 ? (
          <EmptyState icon={<Flag className="h-5 w-5" />} title="没有待处理的举报" description="所有举报都已处理完毕。处理结果：选择「隐藏评论」会隐藏该评论并把同一评论的待处理举报标为已处理；「驳回举报」则保留评论。" />
        ) : (
          <ul className="space-y-3">
            {reports.map((report) => (
              <li key={report.id} className="rounded-xl border border-line bg-paper-raised p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9f2d20]/10 px-2.5 py-1 text-[0.7rem] font-semibold text-[#9f2d20] dark:text-[#f09a84]"><Flag className="h-3 w-3" /> {REASON_TEXT[report.reason] ?? report.reason}</span>
                  <span className="text-xs text-ink-faint">举报于 {formatDateTime(report.createdAt)} · 举报人 {report.reporter.name}（{report.reporter.email}）</span>
                </div>
                {report.detail && <p className="mt-3 rounded-lg bg-paper-deep/60 px-3 py-2 text-sm leading-6 text-ink-soft">补充说明：{report.detail}</p>}
                <div className="mt-4 rounded-lg border border-line px-3.5 py-3">
                  <p className="text-xs font-semibold text-ink">{report.comment.author.name} 的评论 <span className="ml-1 rounded-full bg-paper-deep px-2 py-0.5 text-[0.64rem] font-semibold text-ink-soft">{STATUS_TEXT[report.comment.status]}</span></p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-ink-soft">{report.comment.content}</p>
                  <p className="mt-2 text-xs text-ink-faint">评论于《{report.comment.post.title}》</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={`/blog/${report.comment.post.slug}#comments`} target="_blank" className={buttonClasses({ variant: "ghost", size: "sm", className: "!h-8 !px-2.5 !text-xs" })}><ExternalLink className="h-3.5 w-3.5" /> 查看文章</Link>
                  <form action={resolveReportAction} className="inline-flex">
                    <input type="hidden" name="reportId" value={report.id} />
                    <input type="hidden" name="decision" value="HIDE" />
                    <ConfirmSubmitButton variant="danger" size="sm" className="!h-8 !px-3 !text-xs" confirmMessage="确定隐藏这条评论，并将该评论的所有待处理举报标记为已处理吗？" pendingText="处理中…">隐藏评论</ConfirmSubmitButton>
                  </form>
                  <form action={resolveReportAction} className="inline-flex">
                    <input type="hidden" name="reportId" value={report.id} />
                    <input type="hidden" name="decision" value="DISMISS" />
                    <ConfirmSubmitButton variant="outline" size="sm" className="!h-8 !px-3 !text-xs" confirmMessage="确定驳回这条举报吗？评论会保持当前状态。" pendingText="处理中…">驳回举报</ConfirmSubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : comments.length === 0 ? (
        <EmptyState icon={<MessageSquareText className="h-5 w-5" />} title="没有符合条件的评论" description={q || tab ? "换一个关键词或状态筛选试试。" : "读者在文章下留言后，会出现在这里等待审核。"} />
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li key={comment.id} className="rounded-xl border border-line bg-paper-raised p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper-deep font-serif text-xs font-semibold text-ink-soft">{initials(comment.author.name)}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{comment.author.name}</p>
                    <p className="truncate text-[0.7rem] text-ink-faint">{comment.author.email} · {formatDateTime(comment.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {comment._count.reports > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-[#9f2d20]/10 px-2 py-0.5 text-[0.66rem] font-semibold text-[#9f2d20] dark:text-[#f09a84]"><Flag className="h-3 w-3" /> {comment._count.reports} 条举报</span>}
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${STATUS_STYLE[comment.status]}`}>{STATUS_TEXT[comment.status]}</span>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink-soft">{truncate(comment.content, 500)}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Link href={`/blog/${comment.post.slug}#comments`} target="_blank" className="inline-flex min-w-0 items-center gap-1.5 text-xs text-ink-faint transition-colors hover:text-accent">
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">《{comment.post.title}》</span>
                  {comment._count.replies > 0 && <span className="shrink-0">· {comment._count.replies} 条回复</span>}
                </Link>
                <div className="flex flex-wrap items-center gap-1.5">
                  {comment.status !== "APPROVED" && (
                    <form action={setCommentStatusAction} className="inline-flex">
                      <input type="hidden" name="commentId" value={comment.id} />
                      <input type="hidden" name="status" value="APPROVED" />
                      <SubmitButton variant="primary" size="sm" pendingText="处理中…" className="!h-8 !px-3 !text-xs">通过并公开</SubmitButton>
                    </form>
                  )}
                  {comment.status !== "HIDDEN" && (
                    <form action={setCommentStatusAction} className="inline-flex">
                      <input type="hidden" name="commentId" value={comment.id} />
                      <input type="hidden" name="status" value="HIDDEN" />
                      <ConfirmSubmitButton variant="outline" size="sm" className="!h-8 !px-3 !text-xs" confirmMessage="确定隐藏这条评论吗？隐藏后前台不再显示，作者仍可在个人中心看到状态。" pendingText="处理中…">隐藏</ConfirmSubmitButton>
                    </form>
                  )}
                  {comment.status !== "PENDING" && comment.status !== "APPROVED" && (
                    <form action={setCommentStatusAction} className="inline-flex">
                      <input type="hidden" name="commentId" value={comment.id} />
                      <input type="hidden" name="status" value="PENDING" />
                      <ConfirmSubmitButton variant="ghost" size="sm" className="!h-8 !px-3 !text-xs" confirmMessage="确定把这条评论重新放回待审核吗？" pendingText="处理中…">退回待审</ConfirmSubmitButton>
                    </form>
                  )}
                  <form action={deleteCommentAction} className="inline-flex">
                    <input type="hidden" name="commentId" value={comment.id} />
                    <ConfirmSubmitButton variant="danger" size="sm" className="!h-8 !px-3 !text-xs" confirmMessage="确定永久删除这条评论吗？其下的回复与举报也会一并删除，且无法恢复。" pendingText="删除中…">删除</ConfirmSubmitButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={range.page} totalPages={range.totalPages} total={range.total} basePath="/dashboard/comments" query={{ tab: tab || undefined, q: !isReports ? q || undefined : undefined }} />
    </div>
  );
}