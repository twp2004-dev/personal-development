import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guard";
import { sanitizeContentHtml } from "@/lib/sanitize";

/** 仅管理员可用的正文预览：返回与正式发布相同的净化结果。 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "无权限访问预览接口。" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  const html = (body as { html?: unknown } | null)?.html;
  if (typeof html !== "string") {
    return NextResponse.json({ error: "缺少正文内容。" }, { status: 400 });
  }
  if (html.length > 400_000) {
    return NextResponse.json({ error: "正文内容过长，无法预览。" }, { status: 413 });
  }

  return NextResponse.json({ html: sanitizeContentHtml(html) });
}
