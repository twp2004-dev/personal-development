import { NextResponse } from "next/server";
import { auth } from "@/auth";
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
    // 已登录读者：记录（或刷新）这篇文章的最近阅读时间，供个人主页展示。
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await prisma.readingHistory.upsert({
          where: { userId_postId: { userId, postId: id } },
          create: { userId, postId: id, viewedAt: new Date() },
          update: { viewedAt: new Date() },
        });
      }
    } catch {
      // 阅读历史写入失败不影响阅读量统计和正文展示
    }
    return NextResponse.json({ viewCount: Number(rows[0].viewCount) });
  } catch {
    return NextResponse.json({ error: "统计失败" }, { status: 500 });
  }
}
