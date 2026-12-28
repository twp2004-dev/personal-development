"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveSettingsAction } from "@/app/actions/admin";
import type { ActionState } from "@/lib/action-state";
import type { SiteSettings } from "@/lib/settings";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/feedback";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveSettingsAction, null);
  const valueOf = (key: keyof SiteSettings) => state?.values?.[key] ?? settings[key];
  const errors = state?.fieldErrors ?? {};
  const errorFor = (key: keyof SiteSettings) => errors[key] ? <p className="field-error">{errors[key]}</p> : null;

  return (
    <form action={formAction} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper-raised p-4">
        <div>
          <p className="text-sm font-semibold text-ink">修改后保存即可全站生效</p>
          <p className="mt-0.5 text-xs text-ink-faint">站点名称、首页文案与作者信息会同步更新到前台页面和浏览器标题。</p>
        </div>
        <SubmitButton size="sm" pendingText="保存中…"><Save className="h-4 w-4" /> 保存设置</SubmitButton>
      </div>

      {state?.error && <FormAlert type="error">{state.error}</FormAlert>}
      {state?.ok && state.success && <FormAlert type="success">{state.success}</FormAlert>}

      <section className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6">
        <h2 className="font-serif text-xl font-bold text-ink">站点信息</h2>
        <p className="mt-1 text-sm text-ink-soft">决定站点在导航栏、浏览器标题和搜索结果中的展示。</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="setting-siteName" className="field-label">站点名称</label>
            <input id="setting-siteName" name="siteName" defaultValue={valueOf("siteName")} required maxLength={30} className="field-input" aria-invalid={Boolean(errors.siteName) || undefined} />
            {errorFor("siteName")}
          </div>
          <div>
            <label htmlFor="setting-tagline" className="field-label">站点副标题（可选）</label>
            <input id="setting-tagline" name="tagline" defaultValue={valueOf("tagline")} maxLength={80} className="field-input" aria-invalid={Boolean(errors.tagline) || undefined} />
            {errorFor("tagline")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="setting-siteDescription" className="field-label">站点描述（可选）</label>
            <textarea id="setting-siteDescription" name="siteDescription" defaultValue={valueOf("siteDescription")} rows={2} maxLength={300} className="field-input resize-y" aria-invalid={Boolean(errors.siteDescription) || undefined} />
            <p className="field-hint">用于搜索引擎摘要和社交分享描述，建议 80–150 字。</p>
            {errorFor("siteDescription")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="setting-footerText" className="field-label">页脚文案（可选）</label>
            <input id="setting-footerText" name="footerText" defaultValue={valueOf("footerText")} maxLength={160} className="field-input" aria-invalid={Boolean(errors.footerText) || undefined} />
            {errorFor("footerText")}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6">
        <h2 className="font-serif text-xl font-bold text-ink">首页首屏</h2>
        <p className="mt-1 text-sm text-ink-soft">访客打开首页时看到的第一屏文案，是博客给读者的第一印象。</p>
        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="setting-heroKicker" className="field-label">眉题（可选）</label>
            <input id="setting-heroKicker" name="heroKicker" defaultValue={valueOf("heroKicker")} maxLength={60} placeholder="例如：独立开发者的思考与作品" className="field-input" aria-invalid={Boolean(errors.heroKicker) || undefined} />
            {errorFor("heroKicker")}
          </div>
          <div>
            <label htmlFor="setting-heroTitle" className="field-label">首页主标题</label>
            <textarea id="setting-heroTitle" name="heroTitle" defaultValue={valueOf("heroTitle")} required rows={2} maxLength={80} className="field-input resize-y !py-2.5 !font-serif !text-lg !font-semibold" aria-invalid={Boolean(errors.heroTitle) || undefined} />
            {errorFor("heroTitle")}
          </div>
          <div>
            <label htmlFor="setting-heroDescription" className="field-label">首页介绍（可选）</label>
            <textarea id="setting-heroDescription" name="heroDescription" defaultValue={valueOf("heroDescription")} rows={3} maxLength={300} className="field-input resize-y" aria-invalid={Boolean(errors.heroDescription) || undefined} />
            {errorFor("heroDescription")}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6">
        <h2 className="font-serif text-xl font-bold text-ink">作者与关于页</h2>
        <p className="mt-1 text-sm text-ink-soft">用于首页作者卡片、关于页和文章作者信息。</p>
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="setting-authorName" className="field-label">作者名称</label>
              <input id="setting-authorName" name="authorName" defaultValue={valueOf("authorName")} required maxLength={30} className="field-input" aria-invalid={Boolean(errors.authorName) || undefined} />
              {errorFor("authorName")}
            </div>
            <div>
              <label htmlFor="setting-authorLocation" className="field-label">所在地（可选）</label>
              <input id="setting-authorLocation" name="authorLocation" defaultValue={valueOf("authorLocation")} maxLength={50} className="field-input" aria-invalid={Boolean(errors.authorLocation) || undefined} />
              {errorFor("authorLocation")}
            </div>
          </div>
          <div>
            <label htmlFor="setting-authorBio" className="field-label">作者简介（可选）</label>
            <textarea id="setting-authorBio" name="authorBio" defaultValue={valueOf("authorBio")} rows={3} maxLength={500} className="field-input resize-y" aria-invalid={Boolean(errors.authorBio) || undefined} />
            {errorFor("authorBio")}
          </div>
          <div>
            <label htmlFor="setting-aboutContent" className="field-label">关于页正文（可选）</label>
            <textarea id="setting-aboutContent" name="aboutContent" defaultValue={valueOf("aboutContent")} rows={8} maxLength={8000} className="field-input resize-y" aria-invalid={Boolean(errors.aboutContent) || undefined} />
            <p className="field-hint">支持用空行分隔段落，纯文本展示，不会解析 HTML。</p>
            {errorFor("aboutContent")}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6">
        <h2 className="font-serif text-xl font-bold text-ink">联系方式与社交链接</h2>
        <p className="mt-1 text-sm text-ink-soft">两个邮箱会上下排列显示在页脚；留空的邮箱或链接不会在前台显示。链接必须是以 http:// 或 https:// 开头的完整地址。</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="setting-email" className="field-label">主联系邮箱（可选）</label>
            <input id="setting-email" name="email" type="email" defaultValue={valueOf("email")} maxLength={254} placeholder="you@example.com" className="field-input" aria-invalid={Boolean(errors.email) || undefined} />
            {errorFor("email")}
          </div>
          <div>
            <label htmlFor="setting-emailSecondary" className="field-label">备用联系邮箱（可选）</label>
            <input id="setting-emailSecondary" name="emailSecondary" type="email" defaultValue={valueOf("emailSecondary")} maxLength={254} placeholder="another@example.com" className="field-input" aria-invalid={Boolean(errors.emailSecondary) || undefined} />
            {errorFor("emailSecondary")}
          </div>
          <div>
            <label htmlFor="setting-githubUrl" className="field-label">GitHub 地址（可选）</label>
            <input id="setting-githubUrl" name="githubUrl" type="url" defaultValue={valueOf("githubUrl")} maxLength={500} placeholder="https://github.com/your-name" className="field-input" aria-invalid={Boolean(errors.githubUrl) || undefined} />
            {errorFor("githubUrl")}
          </div>
          <div>
            <label htmlFor="setting-twitterUrl" className="field-label">Twitter / X 地址（可选）</label>
            <input id="setting-twitterUrl" name="twitterUrl" type="url" defaultValue={valueOf("twitterUrl")} maxLength={500} placeholder="https://x.com/your-name" className="field-input" aria-invalid={Boolean(errors.twitterUrl) || undefined} />
            {errorFor("twitterUrl")}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <SubmitButton pendingText="保存中…"><Save className="h-4 w-4" /> 保存设置</SubmitButton>
      </div>
    </form>
  );
}
