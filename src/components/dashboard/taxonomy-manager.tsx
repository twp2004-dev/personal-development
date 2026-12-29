"use client";

import { useActionState, useEffect, useRef } from "react";
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import {
  createCategoryAction, createTagAction, deleteCategoryAction, deleteTagAction, updateCategoryAction, updateTagAction,
} from "@/app/actions/admin";
import type { ActionState } from "@/lib/action-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";
import { ConfirmSubmitButton } from "@/components/dashboard/confirm-submit-button";

type CategoryItem = { id: string; name: string; slug: string; description: string | null; count: number };
type TagItem = { id: string; name: string; slug: string; count: number };

function CategoryCreateForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createCategoryAction, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  const errors = state?.fieldErrors ?? {};
  return (
    <form ref={ref} action={formAction} className="space-y-3">
      {state?.error && <FormAlert type="error">{state.error}</FormAlert>}
      {state?.ok && state.success && <FormAlert type="success">{state.success}</FormAlert>}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="new-category-name" className="field-label">分类名称</label>
          <input id="new-category-name" name="name" required maxLength={30} placeholder="例如：技术笔记" className="field-input" aria-invalid={Boolean(errors.name) || undefined} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="new-category-slug" className="field-label">链接标识（可选）</label>
          <input id="new-category-slug" name="slug" maxLength={100} placeholder="留空按名称自动生成" className="field-input" aria-invalid={Boolean(errors.slug) || undefined} />
          {errors.slug ? <p className="field-error">{errors.slug}</p> : <p className="field-hint">访问地址：/categories/标识</p>}
        </div>
      </div>
      <div>
        <label htmlFor="new-category-desc" className="field-label">分类描述（可选）</label>
        <input id="new-category-desc" name="description" maxLength={200} placeholder="一句话说明这个分类会收录什么内容" className="field-input" aria-invalid={Boolean(errors.description) || undefined} />
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>
      <SubmitButton size="sm" pendingText="创建中…"><Plus className="h-4 w-4" /> 新增分类</SubmitButton>
    </form>
  );
}

function CategoryRow({ category }: { category: CategoryItem }) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateCategoryAction, null);
  const errors = state?.fieldErrors ?? {};
  return (
    <li className="px-4 py-3.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{category.name} <span className="ml-1 rounded-full bg-ink/5 px-2 py-0.5 text-[0.66rem] font-medium text-ink-faint">{category.count} 篇文章</span></p>
          <p className="mt-0.5 truncate text-xs text-ink-faint">/categories/{category.slug}</p>
          {category.description && <p className="mt-1 text-xs leading-5 text-ink-soft">{category.description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <details className="group relative">
            <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium text-ink-soft transition-colors hover:border-accent/50 hover:text-accent [&::-webkit-details-marker]:hidden">
              <Pencil className="h-3.5 w-3.5" /> 编辑
            </summary>
            <div className="mt-2 w-full min-w-[260px] rounded-xl border border-line bg-paper-raised p-4 shadow-lg sm:absolute sm:right-0 sm:z-20 sm:w-80">
              <form action={formAction} className="space-y-3">
                <input type="hidden" name="id" value={category.id} />
                {state?.error && <FormAlert type="error" className="!py-2 !text-xs">{state.error}</FormAlert>}
                {state?.ok && state.success && <FormAlert type="success" className="!py-2 !text-xs">{state.success}</FormAlert>}
                <div>
                  <label htmlFor={`cat-name-${category.id}`} className="field-label">名称</label>
                  <input id={`cat-name-${category.id}`} name="name" defaultValue={category.name} required maxLength={30} className="field-input !py-1.5 !text-sm" aria-invalid={Boolean(errors.name) || undefined} />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor={`cat-slug-${category.id}`} className="field-label">链接标识</label>
                  <input id={`cat-slug-${category.id}`} name="slug" defaultValue={category.slug} maxLength={100} className="field-input !py-1.5 !text-sm" aria-invalid={Boolean(errors.slug) || undefined} />
                  {errors.slug ? <p className="field-error">{errors.slug}</p> : <p className="field-hint">修改后旧链接会失效，请谨慎更改。</p>}
                </div>
                <div>
                  <label htmlFor={`cat-desc-${category.id}`} className="field-label">描述</label>
                  <input id={`cat-desc-${category.id}`} name="description" defaultValue={category.description ?? ""} maxLength={200} className="field-input !py-1.5 !text-sm" aria-invalid={Boolean(errors.description) || undefined} />
                  {errors.description && <p className="field-error">{errors.description}</p>}
                </div>
                <SubmitButton size="sm" pendingText="保存中…">保存修改</SubmitButton>
              </form>
            </div>
          </details>
          <form action={deleteCategoryAction} className="inline-flex">
            <input type="hidden" name="id" value={category.id} />
            <ConfirmSubmitButton variant="ghost" size="sm" className="!h-8 !px-2.5 !text-xs text-[#9f2d20] hover:bg-[#9f2d20]/10 hover:text-[#9f2d20] dark:text-[#f09a84]" confirmMessage={`确定删除分类「${category.name}」吗？${category.count > 0 ? `该分类下的 ${category.count} 篇文章会保留并变为「未分类」。` : "此操作无法恢复。"}`} pendingText="删除中…" title="删除分类"><Trash2 className="h-3.5 w-3.5" /></ConfirmSubmitButton>
          </form>
        </div>
      </div>
    </li>
  );
}

function TagCreateForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createTagAction, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  const errors = state?.fieldErrors ?? {};
  return (
    <form ref={ref} action={formAction} className="space-y-3">
      {state?.error && <FormAlert type="error">{state.error}</FormAlert>}
      {state?.ok && state.success && <FormAlert type="success">{state.success}</FormAlert>}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="new-tag-name" className="field-label">标签名称</label>
          <input id="new-tag-name" name="name" required maxLength={24} placeholder="例如：Next.js" className="field-input" aria-invalid={Boolean(errors.name) || undefined} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="new-tag-slug" className="field-label">链接标识（可选）</label>
          <input id="new-tag-slug" name="slug" maxLength={100} placeholder="留空按名称自动生成" className="field-input" aria-invalid={Boolean(errors.slug) || undefined} />
          {errors.slug ? <p className="field-error">{errors.slug}</p> : <p className="field-hint">访问地址：/tags/标识</p>}
        </div>
      </div>
      <SubmitButton size="sm" pendingText="创建中…"><Plus className="h-4 w-4" /> 新增标签</SubmitButton>
    </form>
  );
}

function TagRow({ tag }: { tag: TagItem }) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateTagAction, null);
  const errors = state?.fieldErrors ?? {};
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink"><span className="text-accent">#</span>{tag.name}</p>
        <p className="truncate text-[0.7rem] text-ink-faint">/tags/{tag.slug} · {tag.count} 篇文章</p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <details className="relative">
          <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium text-ink-soft transition-colors hover:border-accent/50 hover:text-accent [&::-webkit-details-marker]:hidden"><Pencil className="h-3.5 w-3.5" /> 编辑</summary>
          <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-line bg-paper-raised p-4 shadow-lg">
            <form action={formAction} className="space-y-3">
              <input type="hidden" name="id" value={tag.id} />
              {state?.error && <FormAlert type="error" className="!py-2 !text-xs">{state.error}</FormAlert>}
              {state?.ok && state.success && <FormAlert type="success" className="!py-2 !text-xs">{state.success}</FormAlert>}
              <div>
                <label htmlFor={`tag-name-${tag.id}`} className="field-label">名称</label>
                <input id={`tag-name-${tag.id}`} name="name" defaultValue={tag.name} required maxLength={24} className="field-input !py-1.5 !text-sm" aria-invalid={Boolean(errors.name) || undefined} />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor={`tag-slug-${tag.id}`} className="field-label">链接标识</label>
                <input id={`tag-slug-${tag.id}`} name="slug" defaultValue={tag.slug} maxLength={100} className="field-input !py-1.5 !text-sm" aria-invalid={Boolean(errors.slug) || undefined} />
                {errors.slug && <p className="field-error">{errors.slug}</p>}
              </div>
              <SubmitButton size="sm" pendingText="保存中…">保存修改</SubmitButton>
            </form>
          </div>
        </details>
        <form action={deleteTagAction} className="inline-flex">
          <input type="hidden" name="id" value={tag.id} />
          <ConfirmSubmitButton variant="ghost" size="sm" className="!h-8 !px-2.5 !text-xs text-[#9f2d20] hover:bg-[#9f2d20]/10 hover:text-[#9f2d20] dark:text-[#f09a84]" confirmMessage={`确定删除标签「${tag.name}」吗？${tag.count > 0 ? `将从 ${tag.count} 篇文章中移除该标签，文章本身会保留。` : "此操作无法恢复。"}`} pendingText="删除中…" title="删除标签"><Trash2 className="h-3.5 w-3.5" /></ConfirmSubmitButton>
        </form>
      </div>
    </li>
  );
}

export function TaxonomyManager({ categories, tags }: { categories: CategoryItem[]; tags: TagItem[] }) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-paper-raised p-5">
        <div className="mb-4">
          <h2 className="font-serif text-xl font-bold text-ink">分类</h2>
          <p className="mt-1 text-sm text-ink-soft">分类用于文章归档，每篇文章最多属于一个分类。共 {categories.length} 个分类。</p>
        </div>
        <div className="rounded-lg border border-line bg-paper/60 p-4"><CategoryCreateForm /></div>
        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-ink-faint">还没有分类，先在上方创建第一个吧。</p>
        ) : (
          <ul className="mt-4 divide-y divide-line/80 rounded-lg border border-line">
            {categories.map((category) => <CategoryRow key={category.id} category={category} />)}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-line bg-paper-raised p-5">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-ink"><Tag className="h-4.5 w-4.5 text-accent" /> 标签</h2>
          <p className="mt-1 text-sm text-ink-soft">标签可以自由组合，便于读者按主题探索内容。共 {tags.length} 个标签。</p>
        </div>
        <div className="rounded-lg border border-line bg-paper/60 p-4"><TagCreateForm /></div>
        {tags.length === 0 ? (
          <p className="mt-4 text-sm text-ink-faint">还没有标签。</p>
        ) : (
          <ul className="mt-4 grid divide-y divide-line/80 rounded-lg border border-line sm:grid-cols-2 sm:divide-y-0">
            {tags.map((tag) => <div key={tag.id} className="border-b border-line/80 last:border-b-0"><TagRow tag={tag} /></div>)}
          </ul>
        )}
      </section>
    </div>
  );
}