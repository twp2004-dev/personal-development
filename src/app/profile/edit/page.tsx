import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth-guard";
import { AvatarUploader } from "@/components/avatar-uploader";
import { PasswordForm, ProfileInfoForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "编辑资料",
  robots: { index: false, follow: false },
};

export default async function ProfileEditPage() {
  const user = await requireUser("/profile/edit");
  return (
    <div className="wrap max-w-4xl py-10 sm:py-14">
      <Link href="/profile" className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-accent">
        <ArrowLeft className="h-4 w-4" /> 返回个人主页
      </Link>
      <header className="mt-6">
        <p className="eyebrow">Account · 账号设置</p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">编辑个人资料</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft">在这里更换头像、修改个人昵称和简介，也可以更新登录密码。保存后全站会立即使用新的资料。</p>
      </header>

      <div className="mt-8 space-y-6">
        <section className="glass rounded-[18px] p-5 sm:p-7" aria-labelledby="avatar-heading">
          <AvatarUploader name={user.name} initialImage={user.image} />
        </section>

        <section className="glass rounded-[18px] p-5 sm:p-7" aria-labelledby="info-heading">
          <h2 id="info-heading" className="flex items-center gap-2 font-serif text-xl font-bold text-ink"><UserRound className="h-4 w-4 text-accent" /> 基本资料</h2>
          <p className="mt-1 text-sm text-ink-soft">昵称与简介会显示在你的评论旁和个人主页中。</p>
          <div className="mt-5">
            <ProfileInfoForm defaults={{ name: user.name, bio: user.bio ?? "", email: user.email }} />
          </div>
        </section>

        <section className="glass rounded-[18px] p-5 sm:p-7" aria-labelledby="password-heading">
          <h2 id="password-heading" className="flex items-center gap-2 font-serif text-xl font-bold text-ink"><KeyRound className="h-4 w-4 text-accent" /> 修改密码</h2>
          <p className="mt-1 text-sm text-ink-soft">定期更换密码，保护你的账号安全。修改后下次登录请使用新密码。</p>
          <div className="mt-5">
            <PasswordForm />
          </div>
        </section>
      </div>
    </div>
  );
}
