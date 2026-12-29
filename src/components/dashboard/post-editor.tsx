"use client";

import { useActionState, useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Eye, Save, X } from "lucide-react";
import { savePostAction } from "@/app/actions/posts";
import type { ActionState } from "@/lib/action-state";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { CoverUploadButton } from "@/components/dashboard/cover-uploader";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COVER_PRESETS = [
  { label: "纸笺", src: "/covers/paper.svg" },
  { label: "网格", src: "/covers/grid.svg" },
  { label: "轨道", src: "/covers/orbit.svg" },
  { label: "终端", src: "/covers/terminal.svg" },
  { label: "书页", src: "/covers/book.svg" },
  { label: "品牌", src: "/covers/default.svg" },
];

export type PostEditorInitial = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  categoryId: string;
  tags: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  contentHtml: string;
  contentJson: string;
  publishedSlug?: string;
  updatedAt?: string;
};

type CategoryOption = { id: string; name: string };

export function PostEditor({
  initial,
  categories,
  saved,
}: {
  initial: PostEditorInitial;
  categories: CategoryOption[];
  saved: boolean;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(savePostAction, null);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [coverImage, setCoverImage] = useState(initial.coverImage);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [tags, setTags] = useState(initial.tags);
  const [status, setStatus] = useState(initial.status);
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
  const isPublished = status === "PUBLISHED";
  const isEdit = Boolean(initial.id);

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
        <div className="min-w-0">
          <Link href="/dashboard/posts" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-faint transition-colors hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5" /> 返回文章管理
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">{isEdit ? "编辑文章" : "写新文章"}</h1>
          {initial.updatedAt && <p className="mt-1 text-xs text-ink-faint">上次保存于 {initial.updatedAt}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {initial.publishedSlug && isEdit && status === "PUBLISHED" && (
            <Link href={`/blog/${initial.publishedSlug}`} target="_blank" className={buttonClasses({ variant: "ghost", size: "sm" })}>
              <ExternalLink className="h-3.5 w-3.5" /> 查看文章
            </Link>
          )}
          <button type="button" onClick={openPreview} className={buttonClasses({ variant: "outline", size: "sm" })}>
            <Eye className="h-3.5 w-3.5" /> 预览
          </button>
        </div>
      </div>

      {saved && !state?.error && (
        <FormAlert type="success">
          文章已保存{isEdit && initial.publishedSlug && status === "PUBLISHED" ? "并已发布" : ""}。{isEdit ? `阅读链接：/blog/${initial.publishedSlug ?? ""}` : ""}
        </FormAlert>
      )}
      {state?.error && <FormAlert type="error">{state.error}</FormAlert>}

      <form action={formAction} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <input type="hidden" name="id" value={initial.id ?? ""} />
        <input type="hidden" name="contentHtml" value={content.html} />
        <input type="hidden" name="contentJson" value={content.json} />

        <div className="min-w-0 space-y-5">
          <div className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6">
            <label htmlFor="post-title" className="field-label">文章标题</label>
            <input
              id="post-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={120}
              placeholder="起一个让人想点开的标题"
              aria-invalid={Boolean(errors.title) || undefined}
              className="field-input !py-3 !font-serif !text-xl !font-bold sm:!text-2xl"
            />
            {errors.title && <p className="field-error">{errors.title}</p>}

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label htmlFor="post-excerpt" className="field-label">文章摘要</label>
                <span className="text-[0.7rem] text-ink-faint">{excerpt.length} / 300</span>
              </div>
              <textarea
                id="post-excerpt"
                name="excerpt"
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                rows={3}
                maxLength={300}
                placeholder="用两三句话概括这篇文章，会显示在文章列表和分享卡片中。"
                aria-invalid={Boolean(errors.excerpt) || undefined}
                className="field-input resize-y"
              />
              {errors.excerpt && <p className="field-error">{errors.excerpt}</p>}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="field-label !mb-0">正文内容</span>
              <span className="text-[0.7rem] text-ink-faint">保存时自动生成阅读时长</span>
            </div>
            <RichTextEditor initialHtml={initial.contentHtml} initialJson={initial.contentJson} onChange={handleEditorChange} />
            {errors.contentHtml && <p className="field-error">{errors.contentHtml}</p>}
          </div>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-line bg-paper-raised p-4">
            <h2 className="font-serif text-base font-semibold text-ink">发布设置</h2>
            <div className="mt-3">
              <label htmlFor="post-status" className="field-label">状态</label>
              <select id="post-status" name="status" value={status} onChange={(event) => setStatus(event.target.value as PostEditorInitial["status"])} className="field-input">
                <option value="DRAFT">草稿（仅后台可见）</option>
                <option value="PUBLISHED">已发布（公开展示）</option>
                <option value="ARCHIVED">已归档（从前台隐藏）</option>
              </select>
              <p className="field-hint">首次发布时自动记录发布时间；撤回草稿不会清空原发布时间。</p>
            </div>
            <div className="mt-3">
              <label htmlFor="post-slug" className="field-label">链接标识（可选）</label>
              <input
                id="post-slug"
                name="slug"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                maxLength={100}
                placeholder="留空则按标题自动生成"
                aria-invalid={Boolean(errors.slug) || undefined}
                className="field-input"
              />
              {errors.slug ? <p className="field-error">{errors.slug}</p> : <p className="field-hint">文章地址：/blog/你的链接标识，支持中英文自动转写。</p>}
            </div>
            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm text-ink-soft">
              <input type="checkbox" name="featured" checked={featured} onChange={(event) => setFeatured(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
              <span>
                <span className="font-medium text-ink">设为精选</span>
                <span className="mt-0.5 block text-[0.74rem] leading-5 text-ink-faint">精选文章会优先展示在首页。</span>
              </span>
            </label>
            <div className="mt-4 flex items-center gap-2">
              <SubmitButton size="sm" pendingText="保存中…" className="flex-1">
                <Save className="h-3.5 w-3.5" /> {isPublished ? "保存并发布" : "保存文章"}
              </SubmitButton>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-paper-raised p-4">
            <h2 className="font-serif text-base font-semibold text-ink">分类与标签</h2>
            <div className="mt-3">
              <label htmlFor="post-category" className="field-label">分类</label>
              <select id="post-category" name="categoryId" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="field-input">
                <option value="">未分类</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              {errors.categoryId && <p className="field-error">{errors.categoryId}</p>}
            </div>
            <div className="mt-3">
              <label htmlFor="post-tags" className="field-label">标签</label>
              <input
                id="post-tags"
                name="tags"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                maxLength={200}
                placeholder="Next.js, 随笔, 设计"
                aria-invalid={Boolean(errors.tags) || undefined}
                className="field-input"
              />
              {errors.tags ? <p className="field-error">{errors.tags}</p> : <p className="field-hint">用逗号分隔，最多 8 个；不存在的标签会自动创建。</p>}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-paper-raised p-4">
            <h2 className="font-serif text-base font-semibold text-ink">封面图</h2>
            <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-lg border border-line bg-paper-deep">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage || COVER_PRESETS[0].src} alt="封面预览" className="h-full w-full object-cover" />
            </div>
            <label htmlFor="post-cover" className="field-label mt-3">封面地址</label>
            <input
              id="post-cover"
              name="coverImage"
              value={coverImage}
              onChange={(event) => setCoverImage(event.target.value)}
              maxLength={500}
              placeholder="留空使用默认封面，或填写 / 与 http(s) 地址"
              aria-invalid={Boolean(errors.coverImage) || undefined}
              className="field-input"
            />
            {errors.coverImage && <p className="field-error">{errors.coverImage}</p>}
            <CoverUploadButton purpose="post-cover" onUploaded={setCoverImage} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setCoverImage("")} className={cn("rounded-full border px-2.5 py-1 text-[0.72rem] transition-colors", coverImage === "" ? "border-accent/20 bg-accent-soft text-accent" : "border-line text-ink-soft hover:border-accent/50 hover:text-accent")}>默认</button>
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() => setCoverImage(preset.src)}
                  className={cn("rounded-full border px-2.5 py-1 text-[0.72rem] transition-colors", coverImage === preset.src ? "border-accent/20 bg-accent-soft text-accent" : "border-line text-ink-soft hover:border-accent/50 hover:text-accent")}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>
        </aside>
      </form>

      {previewOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="文章预览">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-faint">Preview · 预览</p>
                <p className="mt-0.5 line-clamp-1 font-serif text-lg font-semibold text-ink">{title || "未命名文章"}</p>
              </div>
              <button type="button" onClick={() => setPreviewOpen(false)} aria-label="关闭预览" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="thin-scroll overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
              {previewLoading ? (
                <p className="py-12 text-center text-sm text-ink-faint">正在生成安全预览…</p>
              ) : previewError ? (
                <FormAlert type="error">{previewError}</FormAlert>
              ) : (
                <>
                  <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-ink">{title || "未命名文章"}</h1>
                  {excerpt && <p className="mt-4 font-serif text-base leading-8 text-ink-soft">{excerpt}</p>}
                  <div className="mt-7 border-t border-line pt-7">
                    {previewHtml && previewHtml.replace(/<[^>]*>/g, "").trim() !== "" || /<img\b/i.test(previewHtml) ? (
                      <div className="prose-editorial" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                    ) : (
                      <p className="text-sm text-ink-faint">正文还没有内容。</p>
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