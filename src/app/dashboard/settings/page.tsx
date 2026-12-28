import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/dashboard/settings-form";

export const metadata: Metadata = { title: "站点设置" };

export default async function DashboardSettingsPage() {
  const settings = await getSiteSettings();
  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Settings · 站点设置</p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">站点设置</h1>
        <p className="mt-2 text-sm text-ink-soft">在这里修改站点名称、首页文案、作者介绍与页脚信息，无需改动代码。</p>
      </header>
      <SettingsForm settings={{ ...settings }} />
    </div>
  );
}
