import { readFile } from "node:fs/promises";
import path from "node:path";

// 上传的图片在运行时写入 public/uploads；生产模式（next start）不会自动暴露构建后新增的静态文件，
// 因此用 Route Handler 直接读取磁盘并返回，文件名由服务端随机生成且只允许安全字符。
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};
const SAFE_NAME = /^[a-zA-Z0-9-]+\.(png|jpg|webp|gif)$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = SAFE_NAME.exec(name);
  if (!match) return new Response("Not found", { status: 404 });
  const ext = match[1].toLowerCase();
  try {
    const buffer = await readFile(path.join(process.cwd(), "public", "uploads", name));
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": MIME[ext],
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
