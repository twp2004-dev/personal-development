import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/auth-forms";
import { FormAlert } from "@/components/ui/feedback";
import { safeNextPath } from "@/lib/auth-guard";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = {
  title: "登录",
  description: "登录杨桃coding，参与文章讨论、喜欢与收藏内容。",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LoginPage({ searchParams }: Props) {
  const sp = await searchParams;
  const next = safeNextPath(firstParam(sp.next), "/");
  const registered = firstParam(sp.registered) === "1";
  return (
    <AuthShell
      title="欢迎回来"
      subtitle="登录后继续参与讨论，收藏你喜欢的文章。"
      footer={
        <span>
          还没有账号？{" "}
          <Link href={`/register${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:text-accent-hover">
            免费注册
          </Link>
        </span>
      }
    >
      <div className="space-y-5">
        {registered && <FormAlert type="success">注册成功，请使用新账号登录。若刚设置过密码，请以你设置的密码为准。</FormAlert>}
        <LoginForm next={next} />
      </div>
    </AuthShell>
  );
}
