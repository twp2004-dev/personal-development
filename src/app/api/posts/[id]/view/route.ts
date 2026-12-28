import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }
  try {
    // 用原生 SQL 自增，避免触发 Prisma 的 @updatedAt 把“阅读”误记为“修改”。
    const rows = await prisma.$queryRaw<{ viewCount: number }[]>`UPDATE "Post" SET "viewCount" = "viewCount" + 1 WHERE "id" = ${id} AND "status" = 'PUBLISHED' RETURNING "viewCount"`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 });
    }
    return NextResponse.json({ viewCount: Number(rows[0].viewCount) });
  } catch {
    return NextResponse.json({ error: "统计失败" }, { status: 500 });
  }
}
