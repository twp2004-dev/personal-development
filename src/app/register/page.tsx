import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/auth-forms";
import { getCurrentUser, safeNextPath } from "@/lib/auth-guard";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = {
  title: "注册",
  description: "注册读者账号，参与杨桃coding的讨论。",
  alternates: { canonical: "/register" },
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function RegisterPage({ searchParams }: Props) {
  const sp = await searchParams;
  const next = safeNextPath(firstParam(sp.next), "/profile?welcome=1");
  const user = await getCurrentUser();
  if (user) redirect("/profile");
  return (
    <AuthShell
      title="加入这个社区"
      subtitle="创建一个读者账号，只需几步，就可以开始评论、喜欢与收藏。"
      footer={
        <span>
          已经有账号了？{" "}
          <Link href={`/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:text-accent-hover">
            直接登录
          </Link>
        </span>
      }
    >
      <RegisterForm next={next} />
    </AuthShell>
  );
}
