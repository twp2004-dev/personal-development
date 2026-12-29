"use client";

import { useActionState, useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, Save, X } from "lucide-react";
import { saveProjectAction } from "@/app/actions/projects";
import type { ActionState } from "@/lib/action-state";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { CoverUploadButton } from "@/components/dashboard/cover-uploader";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";
import { buttonClasses } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";

const COVER_PRESETS = [
  { label: "纸笺", src: "/covers/paper.svg" },
  { label: "网格", src: "/covers/grid.svg" },
  { label: "轨道", src: "/covers/orbit.svg" },
  { label: "终端", src: "/covers/terminal.svg" },
  { label: "书页", src: "/covers/book.svg" },
  { label: "品牌", src: "/covers/default.svg" },
];

export type ProjectEditorInitial = {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string;
  techStack: string;
  demoUrl: string;
  repoUrl: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  sortOrder: number;
  startedAt: string;
  featured: boolean;
  contentHtml: string;
  contentJson: string;
  updatedAt?: string;
};

export function ProjectEditor({
  initial,
  saved,
}: {
  initial: ProjectEditorInitial;
  saved: boolean;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveProjectAction, null);
  const [title, setTitle] = useState(initial.title);
  const [summary, setSummary] = useState(initial.summary);
  const [coverImage, setCoverImage] = useState(initial.coverImage);
  const [techStack, setTechStack] = useState(initial.techStack);
  const [demoUrl, setDemoUrl] = useState(initial.demoUrl);
  const [repoUrl, setRepoUrl] = useState(initial.repoUrl);
  const [status, setStatus] = useState(initial.status);
  const [sortOrder, setSortOrder] = useState(String(initial.sortOrder));
  const [startedAt, setStartedAt] = useState(initial.startedAt);
  const [featured, setFeatured] = useState(initial.featured);
  const [content, setContent] = useState({ html: initial.contentHtml, json: initial.contentJson });

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const handleEditorChange = useCallback((payload: { html: string; json: string; text: string }) => {
    setContent({ html: payload.html, json: payload.json });
  }, []);

  const errors = state?.fieldErrors ?? {};
  const isEdit = Boolean(initial.id);
  const stackPreview = techStack.split(/[,，、]/).map((item) => item.trim()).filter(Boolean).slice(0, 20);

  const openPreview = async () => {
    setPreviewOpen(true);
    setPreviewLoading(true);
    setPreviewError("");
    try {
      const response = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: content.html }),
      });
      const data = (await response.json()) as { html?: string; error?: string };
      if (!response.ok || typeof data.html !== "string") {
        setPreviewError(data.error || "预览生成失败，请稍后重试。");
        setPreviewHtml("");
      } else {
        setPreviewHtml(data.html);
      }
    } catch {
      setPreviewError("网络异常，无法生成预览。");
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/dashboard/projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-faint transition-colors hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5" /> 返回项目管理
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">{isEdit ? "编辑项目" : "新建项目"}</h1>
          {initial.updatedAt && <p className="mt-1 text-xs text-ink-faint">上次保存于 {initial.updatedAt}</p>}
        </div>
        <div className="flex items-center gap-2">
          {initial.slug && isEdit && status === "PUBLISHED" && (
            <Link href={`/projects/${initial.slug}`} target="_blank" className={buttonClasses({ variant: "ghost", size: "sm" })}>查看项目页</Link>
          )}
          <button type="button" onClick={openPreview} className={buttonClasses({ variant: "outline", size: "sm" })}>
            <Eye className="h-3.5 w-3.5" /> 预览
          </button>
        </div>
      </div>

      {saved && !state?.error && <FormAlert type="success">项目已保存{status === "PUBLISHED" ? "并已发布" : ""}。</FormAlert>}
      {state?.error && <FormAlert type="error">{state.error}</FormAlert>}

      <form action={formAction} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <input type="hidden" name="id" value={initial.id ?? ""} />
        <input type="hidden" name="contentHtml" value={content.html} />
        <input type="hidden" name="contentJson" value={content.json} />

        <div className="min-w-0 space-y-5">
          <div className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6">
            <label htmlFor="project-title" className="field-label">项目名称</label>
            <input id="project-title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={120} placeholder="给项目起个名字" className="field-input !py-3 !font-serif !text-xl !font-bold" />
            {errors.title && <p className="field-error">{errors.title}</p>}

            <div className="mt-4">
              <label htmlFor="project-summary" className="field-label">一句话简介</label>
              <textarea id="project-summary" name="summary" value={summary} onChange={(event) => setSummary(event.target.value)} rows={3} maxLength={400} placeholder="这个项目解决了什么问题？用了哪些关键技术？" className="field-input resize-y" />
              {errors.summary && <p className="field-error">{errors.summary}</p>}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="field-label !mb-0">项目详情</span>
              <span className="text-[0.7rem] text-ink-faint">支持小标题、列表、代码块与图片</span>
            </div>
            <RichTextEditor initialHtml={initial.contentHtml} initialJson={initial.contentJson} onChange={handleEditorChange} />
            {errors.contentHtml && <p className="field-error">{errors.contentHtml}</p>}
          </div>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-line bg-paper-raised p-4">
            <h2 className="font-serif text-base font-semibold text-ink">发布设置</h2>
            <div className="mt-3">
              <label htmlFor="project-status" className="field-label">状态</label>
              <select id="project-status" name="status" value={status} onChange={(event) => setStatus(event.target.value as ProjectEditorInitial["status"])} className="field-input">
                <option value="DRAFT">草稿</option>
                <option value="PUBLISHED">已发布</option>
                <option value="ARCHIVED">已归档</option>
              </select>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="project-sort" className="field-label">排序权重</label>
                <input id="project-sort" name="sortOrder" type="number" min={0} max={9999} value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className="field-input" />
              </div>
              <div>
                <label htmlFor="project-started" className="field-label">开始日期</label>
                <input id="project-started" name="startedAt" type="date" value={startedAt} onChange={(event) => setStartedAt(event.target.value)} className="field-input" />
              </div>
            </div>
            {(errors.sortOrder || errors.startedAt) && <p className="field-error">{errors.sortOrder || errors.startedAt}</p>}
            <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm text-ink-soft">
              <input type="checkbox" name="featured" checked={featured} onChange={(event) => setFeatured(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
              <span>
                <span className="font-medium text-ink">设为精选项目</span>
                <span className="mt-0.5 block text-[0.74rem] leading-5 text-ink-faint">精选项目会优先排在作品列表前面。</span>
              </span>
            </label>
            <SubmitButton size="sm" pendingText="保存中…" className="mt-4 w-full">
              <Save className="h-3.5 w-3.5" /> 保存项目
            </SubmitButton>
          </section>

          <section className="rounded-xl border border-line bg-paper-raised p-4">
            <h2 className="font-serif text-base font-semibold text-ink">技术栈与链接</h2>
            <div className="mt-3">
              <label htmlFor="project-stack" className="field-label">技术栈</label>
              <input id="project-stack" name="techStack" value={techStack} onChange={(event) => setTechStack(event.target.value)} maxLength={200} placeholder="Next.js, TypeScript, PostgreSQL" className="field-input" />
              {errors.techStack ? <p className="field-error">{errors.techStack}</p> : <p className="field-hint">用逗号分隔，最多 20 个。</p>}
              {stackPreview.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {stackPreview.map((item) => <span key={item} className="rounded-full bg-paper-deep px-2.5 py-0.5 text-[0.7rem] text-ink-soft">{item}</span>)}
                </div>
              )}
            </div>
            <div className="mt-3">
              <label htmlFor="project-demo" className="field-label">在线演示地址</label>
              <input id="project-demo" name="demoUrl" value={demoUrl} onChange={(event) => setDemoUrl(event.target.value)} maxLength={500} placeholder="https://…（可选）" className="field-input" />
              {errors.demoUrl && <p className="field-error">{errors.demoUrl}</p>}
            </div>
            <div className="mt-3">
              <label htmlFor="project-repo" className="field-label">源码仓库地址</label>
              <input id="project-repo" name="repoUrl" value={repoUrl} onChange={(event) => setRepoUrl(event.target.value)} maxLength={500} placeholder="https://github.com/…（可选）" className="field-input" />
              {errors.repoUrl && <p className="field-error">{errors.repoUrl}</p>}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-paper-raised p-4">
            <h2 className="font-serif text-base font-semibold text-ink">项目封面</h2>
            <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-lg border border-line bg-paper-deep">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage || COVER_PRESETS[0].src} alt="封面预览" className="h-full w-full object-cover" />
            </div>
            <label htmlFor="project-cover" className="field-label mt-3">封面地址</label>
            <input id="project-cover" name="coverImage" value={coverImage} onChange={(event) => setCoverImage(event.target.value)} maxLength={500} placeholder="留空使用默认封面" className="field-input" />
            {errors.coverImage && <p className="field-error">{errors.coverImage}</p>}
            <CoverUploadButton purpose="project-cover" onUploaded={setCoverImage} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setCoverImage("")} className={cn("rounded-full border px-2.5 py-1 text-[0.72rem] transition-colors", coverImage === "" ? "border-accent/20 bg-accent-soft text-accent" : "border-line text-ink-soft hover:border-accent/50 hover:text-accent")}>默认</button>
              {COVER_PRESETS.map((preset) => (
                <button key={preset.src} type="button" onClick={() => setCoverImage(preset.src)} className={cn("rounded-full border px-2.5 py-1 text-[0.72rem] transition-colors", coverImage === preset.src ? "border-accent/20 bg-accent-soft text-accent" : "border-line text-ink-soft hover:border-accent/50 hover:text-accent")}>{preset.label}</button>
              ))}
            </div>
          </section>
        </aside>
      </form>

      {previewOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="项目预览">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-faint">Preview · 预览</p>
                <p className="mt-0.5 line-clamp-1 font-serif text-lg font-semibold text-ink">{title || "未命名项目"}</p>
              </div>
              <button type="button" onClick={() => setPreviewOpen(false)} aria-label="关闭预览" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"><X className="h-4.5 w-4.5" /></button>
            </div>
            <div className="thin-scroll overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
              {previewLoading ? (
                <p className="py-12 text-center text-sm text-ink-faint">正在生成安全预览…</p>
              ) : previewError ? (
                <FormAlert type="error">{previewError}</FormAlert>
              ) : (
                <>
                  <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-ink">{title || "未命名项目"}</h1>
                  {startedAt && <p className="mt-2 text-xs text-ink-faint">{formatDate(startedAt)}</p>}
                  {summary && <p className="mt-4 font-serif text-base leading-8 text-ink-soft">{summary}</p>}
                  {stackPreview.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{stackPreview.map((item) => <span key={item} className="rounded-full bg-paper-deep px-2.5 py-1 text-xs text-ink-soft">{item}</span>)}</div>}
                  <div className="mt-7 border-t border-line pt-7">
                    {previewHtml && previewHtml.replace(/<[^>]*>/g, "").trim() !== "" || /<img\b/i.test(previewHtml) ? (
                      <div className="prose-editorial" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                    ) : (
                      <p className="text-sm text-ink-faint">项目详情还没有内容。</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}