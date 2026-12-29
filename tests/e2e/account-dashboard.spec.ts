import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { ADMIN, cleanupE2eData, closePool, expectEventually, getPool, loginAs, registerUser, uniqueSuffix } from "./helpers";

const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lYQ5XwAAAABJRU5ErkJggg==",
  "base64",
);

test.describe("账号与后台联动", () => {
  test.afterAll(async () => {
    await cleanupE2eData();
    await closePool();
  });

  test("个人资料上传头像后，顶部导航与后台侧栏显示同一头像；顶栏不再有后台快捷按钮", async ({ page }) => {
    test.setTimeout(90_000);
    const db = getPool();
    const suffix = uniqueSuffix();
    const email = "admin-avatar-" + suffix + "@e2e.example.com";
    const password = "AdminAvatar2026x!";
    const name = "E2E-头像管理员";
    let uploadedUrl: string | null = null;
    try {
      await registerUser(page, name, email, password);
      await db.query('UPDATE "User" SET role = \'ADMIN\' WHERE email = $1', [email]);

      await page.goto("/profile/edit");
      await page.locator("#avatar-file").setInputFiles({ name: "avatar.png", mimeType: "image/png", buffer: tinyPng });
      await expect(page.getByText("头像已更新。")).toBeVisible({ timeout: 20_000 });
      const saved = await db.query('SELECT image FROM "User" WHERE email = $1', [email]);
      uploadedUrl = saved.rows[0]?.image ?? null;
      expect(uploadedUrl).toMatch(/^\/uploads\/[a-zA-Z0-9-]+\.png$/);

      // 头像更新后顶部导航立即同步（同一个 User.image 数据源）
      await expect(page.locator('header a[href="/profile"] img')).toHaveAttribute("src", uploadedUrl as string);
      // 顶栏右侧不再单独保留「后台」按钮；快捷抽屉里的管理后台入口仍在
      await expect(page.locator('header .nb-bar a[href="/dashboard"]')).toHaveCount(0);
      await expect(page.locator('#quick-nav a[href="/dashboard"]')).toContainText("管理后台");

      // 从个人中心点击「进入后台」，后台侧栏头像应与顶栏、个人资料头像完全一致
      await page.goto("/profile");
      await page.getByRole("link", { name: /进入后台/ }).click();
      await page.waitForURL(/\/dashboard$/);
      await expect(page.getByRole("heading", { name: "写作与运营概览" })).toBeVisible();
      const sideAvatar = page.locator('aside img[alt="' + name + '的头像"]');
      await expect(sideAvatar).toHaveCount(1);
      await expect(sideAvatar).toHaveAttribute("src", uploadedUrl as string);
      await expect(page.locator('header a[href="/profile"] img')).toHaveAttribute("src", uploadedUrl as string);
      await expect(page.locator('header .nb-bar a[href="/dashboard"]')).toHaveCount(0);
      expect((await sideAvatar.evaluate((el) => (el as HTMLImageElement).naturalWidth)) > 0).toBe(true);
    } finally {
      await db.query('DELETE FROM "User" WHERE email = $1', [email]);
      if (uploadedUrl) await fs.unlink(path.join(process.cwd(), "public", "uploads", path.basename(uploadedUrl))).catch(() => {});
    }
  });

  test("读者可举报评论，管理员从后台「待处理举报」入口进入并驳回或隐藏", async ({ page }) => {
    test.setTimeout(120_000);
    const db = getPool();
    const suffix = uniqueSuffix();
    const marker = "E2E-COMMENT-举报测试-" + suffix;
    const detail = "E2E 举报补充说明 " + suffix;
    const secondDetail = "E2E 第二次举报说明 " + suffix;
    const readerEmail = "reader-report-" + suffix + "@e2e.example.com";
    const readerPassword = "ReaderReport2026x!";
    const commentId = "e2ecomment-" + suffix;
    const secondReportId = "e2ereport2-" + suffix;
    const post = (await db.query('SELECT id, slug FROM "Post" WHERE status = \'PUBLISHED\' ORDER BY "publishedAt" DESC NULLS LAST, "createdAt" DESC LIMIT 1')).rows[0];
    expect(post, "需要至少一篇已发布文章用于挂载测试评论").toBeTruthy();
    const author = (await db.query('SELECT id FROM "User" WHERE email = $1', [ADMIN.email])).rows[0];
    expect(author, "需要管理员账号用于挂载测试评论").toBeTruthy();
    try {
      // 准备一条「由他人发布的已公开评论」供读者举报
      await db.query(
        'INSERT INTO "Comment" (id, content, status, "postId", "authorId", "createdAt", "updatedAt") VALUES ($1, $2, \'APPROVED\'::"CommentStatus", $3, $4, NOW(), NOW()) RETURNING id',
        [commentId, marker, post.id, author.id],
      );
      await registerUser(page, "E2E-举报读者", readerEmail, readerPassword);
      await page.goto(`/blog/${post.slug}#comments`);
      const commentItem = page.locator("#comments li").filter({ hasText: marker });
      await expect(commentItem).toHaveCount(1);
      await commentItem.getByRole("button", { name: "举报" }).click();
      await commentItem.locator("select").selectOption("spam");
      await commentItem.locator("textarea").fill(detail);
      await commentItem.getByRole("button", { name: "提交举报" }).click();
      await expect(commentItem.getByText("举报已提交，管理员会尽快处理。")).toBeVisible({ timeout: 15_000 });
      const report = await expectEventually(async () => {
        const res = await db.query(
          'SELECT r.id, r.status, r.reason, r.detail FROM "CommentReport" r JOIN "User" u ON u.id = r."reporterId" WHERE r."commentId" = $1 AND u.email = $2',
          [commentId, readerEmail],
        );
        return res.rows[0] ?? null;
      }, "读者提交的举报应写入数据库");
      expect(report.status).toBe("PENDING");
      expect(report.reason).toBe("spam");
      expect(report.detail).toBe(detail);

      // 切换为管理员：后台概览的「待处理举报」磁贴可直达「举报待处理」；侧栏不再重复放置该入口
      await page.context().clearCookies();
      await loginAs(page, ADMIN.email, ADMIN.password);
      await page.goto("/dashboard");
      const overviewReports = page.locator('main a[href="/dashboard/comments?tab=reports"]').filter({ hasText: "去处理" });
      await expect(overviewReports).toHaveCount(1);
      await expect(overviewReports).toContainText("待处理举报");
      const sidebarReports = page.locator('aside a[href="/dashboard/comments?tab=reports"]');
      await expect(sidebarReports).toHaveCount(0);
      await overviewReports.click();
      await page.waitForURL(/\/dashboard\/comments\?tab=reports$/);
      await expect(page.getByRole("heading", { name: "评论审核" })).toBeVisible();
      await expect(page.locator('a[href="/dashboard/comments?tab=reports"]').filter({ hasText: "举报待处理" })).toBeVisible();

      // 场景一：驳回举报 —— 举报被标记为已驳回，评论保持公开
      const reportItem = page.locator("main li").filter({ hasText: marker });
      await expect(reportItem).toHaveCount(1);
      await expect(reportItem).toContainText("垃圾广告");
      await expect(reportItem).toContainText(detail);
      page.once("dialog", (dialog) => dialog.accept());
      await reportItem.getByRole("button", { name: "驳回举报" }).click();
      await expect.poll(async () => (await db.query('SELECT status FROM "CommentReport" WHERE id = $1', [report.id])).rows[0]?.status).toBe("DISMISSED");
      await expect.poll(async () => (await db.query('SELECT status FROM "Comment" WHERE id = $1', [commentId])).rows[0]?.status).toBe("APPROVED");
      await page.goto(`/blog/${post.slug}#comments`);
      await expect(page.locator("#comments li").filter({ hasText: marker })).toHaveCount(1);

      // 场景二：隐藏评论 —— 再写入一条待处理举报，管理员点击「隐藏评论」后评论被隐藏且举报标记为已处理
      await db.query(
        'INSERT INTO "CommentReport" (id, reason, detail, status, "commentId", "reporterId", "createdAt") VALUES ($1, \'abuse\', $2, \'PENDING\'::"ReportStatus", $3, $4, NOW())',
        [secondReportId, secondDetail, commentId, author.id],
      );
      await page.goto("/dashboard/comments?tab=reports");
      const secondItem = page.locator("main li").filter({ hasText: secondDetail });
      await expect(secondItem).toHaveCount(1);
      await expect(secondItem).toContainText(marker);
      page.once("dialog", (dialog) => dialog.accept());
      await secondItem.getByRole("button", { name: "隐藏评论" }).click();
      await expect.poll(async () => (await db.query('SELECT status FROM "CommentReport" WHERE id = $1', [secondReportId])).rows[0]?.status).toBe("RESOLVED");
      await expect.poll(async () => (await db.query('SELECT status FROM "Comment" WHERE id = $1', [commentId])).rows[0]?.status).toBe("HIDDEN");
      await page.goto(`/blog/${post.slug}#comments`);
      await expect(page.locator("#comments li").filter({ hasText: marker })).toHaveCount(0);
    } finally {
      await db.query('DELETE FROM "Comment" WHERE id = $1', [commentId]);
      await db.query('DELETE FROM "User" WHERE email = $1', [readerEmail]);
    }
  });
});
