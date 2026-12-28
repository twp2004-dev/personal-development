import type { Metadata } from "next";
import Link from "next/link";
import { Edit3, ExternalLink, FolderKanban, Plus, Search, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { deleteProjectAction, updateProjectStatusAction } from "@/app/actions/projects";
import { Pagination } from "@/components/pagination";
import { EmptyState, FormAlert } from "@/components/ui/feedback";
import { ConfirmSubmitButton } from "@/components/dashboard/confirm-submit-button";
import { buttonClasses } from "@/components/ui/button";
import { firstParam, formatDate, pageRange, parsePage, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "项目管理" };

const PAGE_SIZE = 10;
const STATUS_TEXT: Record<string, string> = { PUBLISHED: "已发布", DRAFT: "草稿", ARCHIVED: "已归档" };
const STATUS_STYLE: Record<string, string> = {
  PUBLISHED: "bg-forest/10 text-forest",
  DRAFT: "bg-paper-deep text-ink-soft",
  ARCHIVED: "bg-[#9f2d20]/10 text-[#9f2d20] dark:text-[#f09a84]",
};

export default async function DashboardProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = (firstParam(sp.q) ?? "").trim().slice(0, 80);
  const deleted = firstParam(sp.deleted);
  const where = q ? { title: { contains: q, mode: "insensitive" as const } } : {};
  const count = await prisma.project.count({ where });
  const range = pageRange(count, parsePage(firstParam(sp.page)), PAGE_SIZE);
  const projects = await prisma.project.findMany({
    where,
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
    skip: range.skip,
    take: PAGE_SIZE,
    select: {
      id: true, title: true, slug: true, status: true, featured: true, sortOrder: true, startedAt: true, updatedAt: true, coverImage: true,
      _count: { select: { likes: true } },
    },
  });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Projects · 项目</p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">项目管理</h1>
          <p className="mt-2 text-sm text-ink-soft">共 {count} 个项目。管理作品集的展示、排序与发布状态。</p>
        </div>
        <Link href="/dashboard/projects/new" className={buttonClasses({ size: "sm" })}>
          <Plus className="h-4 w-4" /> 新建项目
        </Link>
      </header>

      {deleted && <FormAlert type="success">项目《{deleted}》已永久删除。</FormAlert>}

      <form method="get" action="/dashboard/projects" className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper-raised p-4">
        <label htmlFor="project-search" className="sr-only">搜索项目名称</label>
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input id="project-search" name="q" defaultValue={q} placeholder="搜索项目名称…" maxLength={80} className="field-input !py-2 !pl-8 !text-sm" />
        </div>
        <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>搜索</button>
        {q && <Link href="/dashboard/projects" className="text-xs text-ink-faint hover:text-ink">清除</Link>}
      </form>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title={q ? "没有找到匹配的项目" : "还没有项目"}
          description={q ? "换一个关键词试试。" : "把做过的事情整理成作品，让别人更快了解你。"}
          action={<Link href="/dashboard/projects/new" className={buttonClasses({ size: "sm" })}><Plus className="h-4 w-4" /> 新建项目</Link>}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-paper-raised">
          <div className="hidden grid-cols-[minmax(0,1fr)_86px_70px_190px] gap-3 border-b border-line bg-paper-deep/50 px-4 py-2.5 text-[0.7rem] font-semibold tracking-[0.08em] text-ink-faint lg:grid">
            <span>项目</span><span>状态</span><span>数据</span><span className="text-right">操作</span>
          </div>
          <ul className="divide-y divide-line/80">
            {projects.map((project) => (
              <li key={project.id} className="grid gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_86px_70px_190px] lg:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="hidden h-12 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-paper-deep sm:block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={project.coverImage || "/covers/paper.svg"} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/projects/${project.id}/edit`} className="truncate font-medium text-ink transition-colors hover:text-accent">{project.title}</Link>
                      {project.featured && <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[0.64rem] font-semibold text-accent">精选</span>}
                    </div>
                    <p className="mt-1 text-[0.72rem] leading-5 text-ink-faint">
                      {project.startedAt ? `开始于 ${formatDate(project.startedAt)} · ` : ""}权重 {project.sortOrder}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${STATUS_STYLE[project.status]}`}>{STATUS_TEXT[project.status]}</span>
                </div>
                <div className="text-[0.72rem] text-ink-faint">赞 {project._count.likes}</div>
                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                  <Link href={`/dashboard/projects/${project.id}/edit`} className={buttonClasses({ variant: "outline", size: "sm", className: "!h-8 !px-2.5 !text-xs" })} title="编辑">
                    <Edit3 className="h-3.5 w-3.5" /> 编辑
                  </Link>
                  {project.status === "PUBLISHED" && (
                    <Link href={`/projects/${project.slug}`} target="_blank" className={buttonClasses({ variant: "ghost", size: "sm", className: "!h-8 !px-2.5 !text-xs" })} title="查看项目页">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <form action={updateProjectStatusAction} className="inline-flex">
                    <input type="hidden" name="id" value={project.id} />
                    <input type="hidden" name="status" value={project.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                    <ConfirmSubmitButton
                      size="sm" variant="ghost" className="!h-8 !px-2.5 !text-xs" pendingText="…"
                      confirmMessage={project.status === "PUBLISHED" ? `确定将项目《${truncate(project.title, 30)}》下架为草稿吗？` : `确定发布项目《${truncate(project.title, 30)}》吗？`}
                    >
                      {project.status === "PUBLISHED" ? "下架" : "发布"}
                    </ConfirmSubmitButton>
                  </form>
                  <form action={deleteProjectAction} className="inline-flex">
                    <input type="hidden" name="id" value={project.id} />
                    <ConfirmSubmitButton
                      size="sm" variant="ghost" className="!h-8 !px-2.5 !text-xs text-[#9f2d20] hover:bg-[#9f2d20]/10 hover:text-[#9f2d20] dark:text-[#f09a84]" pendingText="删除中…" title="删除项目"
                      confirmMessage={`确定永久删除项目《${truncate(project.title, 30)}》吗？该项目的点赞记录也会一并删除，且无法恢复。`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Pagination page={range.page} totalPages={range.totalPages} total={range.total} basePath="/dashboard/projects" query={{ q: q || undefined }} />
    </div>
  );
}
