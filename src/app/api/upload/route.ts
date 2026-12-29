import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guard";
import { MAX_UPLOAD_BYTES, buildUploadUrl, canUploadPurpose, detectImageKind } from "@/lib/upload";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录后再上传图片。" }, { status: 401 });
  }
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "上传内容格式不正确。" }, { status: 400 });
  }
  const purpose = formData.get("purpose");
  if (typeof purpose !== "string" || !canUploadPurpose(user.role, purpose)) {
    return NextResponse.json({ error: "没有上传此类图片的权限。" }, { status: 403 });
  }
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "请选择要上传的图片。" }, { status: 400 });
  }
  if (file.size <= 0) {
    return NextResponse.json({ error: "图片内容为空。" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "图片不能超过 5MB，请压缩后再试。" }, { status: 413 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImageKind(bytes);
  if (!kind) {
    return NextResponse.json({ error: "仅支持 JPG、PNG、WebP 或 GIF 图片。" }, { status: 415 });
  }
  try {
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const fileName = randomUUID();
    await writeFile(path.join(dir, `${fileName}.${kind.ext}`), bytes);
    return NextResponse.json({ url: buildUploadUrl(fileName, kind.ext) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "保存图片失败，请稍后再试。" }, { status: 500 });
  }
}
