import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { cleanupE2eData, closePool, getPool, registerUser, uniqueSuffix } from "./helpers";

const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lYQ5XwAAAABJRU5ErkJggg==",
  "base64",
);

test.afterAll(async () => {
  await cleanupE2eData();
  await closePool();
});

test.describe("列表分页与个人资料", () => {
  test("文章每页 10 篇、项目每页 4 个，极简页码与上下页可翻页", async ({ page }) => {
    test.setTimeout(90_000);
    const db = getPool();
    const suffix = uniqueSuffix();
    const author = (await db.query('SELECT id FROM "User" WHERE role = \'ADMIN\' LIMIT 1')).rows[0];
    expect(author, "需要至少一个管理员用于挂载临时内容").toBeTruthy();
    const postPrefix = "TEMP-分页测试文章-" + suffix + "-";
    const projectPrefix = "TEMP-分页测试项目-" + suffix + "-";
    const postIds: string[] = [];
    const projectIds: string[] = [];
    try {
      const publishedPosts = Number((await db.query('SELECT COUNT(*)::int AS n FROM "Post" WHERE status = \'PUBLISHED\'')).rows[0].n);
      const publishedProjects = Number((await db.query('SELECT COUNT(*)::int AS n FROM "Project" WHERE status = \'PUBLISHED\'')).rows[0].n);
      const addPosts = Math.max(1, 14 - publishedPosts);
      const addProjects = Math.max(1, 6 - publishedProjects);
      for (let i = 0; i < addPosts; i += 1) {
        const id = "temppost-" + suffix + "-" + i;
        postIds.push(id);
        await db.query(
          'INSERT INTO "Post" (id,title,slug,excerpt,"contentJson","contentHtml","plainText",status,"readingTime","publishedAt","createdAt","updatedAt","authorId") VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8::"PostStatus",1,NOW(),NOW(),NOW(),$9)',
          [id, postPrefix + i, "temp-page-post-" + suffix + "-" + i, "用于验收分页的临时文章摘要，测试结束后自动清理。", JSON.stringify({ type: "doc", content: [] }), "<p>临时正文</p>", "临时正文", "PUBLISHED", author.id],
        );
      }
      for (let i = 0; i < addProjects; i += 1) {
        const id = "tmpproj-" + suffix + "-" + i;
        projectIds.push(id);
        await db.query(
          'INSERT INTO "Project" (id,title,slug,summary,"contentJson","contentHtml","plainText","techStack",status,"sortOrder","createdAt","updatedAt","authorId") VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9::"ProjectStatus",100,NOW(),NOW(),$10)',
          [id, projectPrefix + i, "temp-page-project-" + suffix + "-" + i, "用于验收项目分页的临时项目摘要，测试结束后自动清理。", JSON.stringify({ type: "doc", content: [] }), "<p>临时正文</p>", "临时正文", ["Next.js", "E2E-PAGE"], "PUBLISHED", author.id],
        );
      }
      const totalPosts = publishedPosts + addPosts;
      const totalProjects = publishedProjects + addProjects;

      // 文章：行式玻璃卡片，第一页 10 行，底部只保留箭头与页码
      await page.goto("/blog");
      const rows = page.locator("main article.glass");
      await expect(rows).toHaveCount(10);
      const pager = page.locator("nav.site-pager");
      await expect(pager).toBeVisible();
      await expect(pager.locator(".sp-num")).toHaveText(["1", "2"]);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("1");
      await expect(pager.locator(".sp-num.is-on")).toHaveAttribute("aria-current", "page");
      // 不再显示面包屑、条目范围文字或实心页码底块
      await expect(page.locator(".pg-bc")).toHaveCount(0);
      await expect(pager).not.toContainText("共 ");
      await expect(pager).not.toContainText("条");
      expect(await pager.locator(".sp-num.is-on").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
      expect(await pager.locator(".sp-num.is-on").evaluate((el) => getComputedStyle(el, "::after").height)).not.toBe("0px");
      await expect(pager.locator('.sp-btn[aria-label="上一页"]')).toHaveAttribute("aria-disabled", "true");

      await pager.locator('a.sp-btn[aria-label="下一页"]').click();
      await page.waitForURL(/\/blog\?page=2$/);
      await expect(rows).toHaveCount(totalPosts - 10);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("2");
      await expect(pager.locator('.sp-btn[aria-label="下一页"]')).toHaveAttribute("aria-disabled", "true");
      await expect(pager.locator('a.sp-btn[aria-label="上一页"]')).toHaveAttribute("rel", "prev");

      // 点击页码 1 回到第一页
      await pager.locator('a.sp-num[data-page="1"]').click();
      await page.waitForURL(/\/blog$/);
      await expect(rows).toHaveCount(10);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("1");

      // 分类筛选后的条数不受影响，分页仍只显示页码
      await page.goto("/blog?category=engineering");
      await expect(rows.first()).toBeVisible();
      await expect(page.locator("nav.site-pager .sp-num.is-on")).toHaveText("1");

      // 项目：每页 4 个
      await page.goto("/projects");
      const cards = page.locator("main article.glass");
      await expect(cards).toHaveCount(4);
      await expect(pager.locator(".sp-num")).toHaveText(["1", "2"]);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("1");
      await expect(pager).not.toContainText("共 ");
      await pager.locator('a.sp-btn[aria-label="下一页"]').click();
      await page.waitForURL(/\/projects\?page=2$/);
      await expect(cards).toHaveCount(totalProjects - 4);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("2");
      await pager.locator('a.sp-num[data-page="1"]').click();
      await page.waitForURL(/\/projects$/);
      await expect(cards).toHaveCount(4);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("1");

      // 技术筛选只剩一页时，不显示多余页码，上下页禁用
      await page.goto("/projects?tech=E2E-PAGE");
      await expect(cards).toHaveCount(addProjects);
      await expect(pager.locator(".sp-num")).toHaveText(["1"]);
      await expect(pager.locator(".sp-num.is-on")).toHaveText("1");
      await expect(pager.locator('.sp-btn[aria-label="下一页"]')).toHaveAttribute("aria-disabled", "true");
      await expect(pager.locator('.sp-btn[aria-label="上一页"]')).toHaveAttribute("aria-disabled", "true");
    } finally {
      if (postIds.length) await db.query('DELETE FROM "Post" WHERE id = ANY($1::text[])', [postIds]);
      if (projectIds.length) await db.query('DELETE FROM "Project" WHERE id = ANY($1::text[])', [projectIds]);
    }
  });

  test("读者有独立的资料编辑页，可上传本地头像并恢复默认头像", async ({ page }) => {
    test.setTimeout(90_000);
    const suffix = uniqueSuffix();
    const email = "reader-edit-" + suffix + "@e2e.example.com";
    const password = "ReaderEdit2026x!";
    const db = getPool();
    let uploadedUrl: string | null = null;
    try {
      await registerUser(page, "E2E-编辑读者", email, password);

      // 阅读记录：打开已发布文章后，个人主页默认展示最近阅读
      await page.goto("/blog/build-a-blog-with-nextjs-16");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("从零搭建这个博客");
      await page.waitForTimeout(1500);
      await page.goto("/profile");
      await expect(page.getByRole("tab", { name: /最近阅读/ })).toBeVisible();
      await expect(page.locator('main a[href="/blog/build-a-blog-with-nextjs-16"]').first()).toBeVisible();

      // 编辑资料按钮跳转到独立页面
      await page.getByRole("link", { name: /编辑资料/ }).first().click();
      await page.waitForURL(/\/profile\/edit$/);
      await expect(page.getByRole("heading", { name: "编辑个人资料" })).toBeVisible();
      await expect(page.locator("#profile-name")).toHaveValue("E2E-编辑读者");
      await expect(page.locator("#profile-bio")).toBeVisible();
      await expect(page.locator("#current-password")).toBeVisible();
      await expect(page.locator("#new-password")).toBeVisible();
      await expect(page.locator("#confirm-new-password")).toBeVisible();

      // 从本地选择图片：客户端上传接口 -> 写入头像地址 -> 刷新页面后头像仍是上传的图片
      await page.locator("#avatar-file").setInputFiles({ name: "avatar.png", mimeType: "image/png", buffer: tinyPng });
      await expect(page.getByText("头像已更新。")).toBeVisible({ timeout: 20_000 });
      const saved = await db.query('SELECT image FROM "User" WHERE email = $1', [email]);
      uploadedUrl = saved.rows[0]?.image ?? null;
      expect(uploadedUrl).toMatch(/^\/uploads\/[a-zA-Z0-9-]+\.png$/);
      await expect(page.locator('img[alt="头像预览"]')).toHaveAttribute("src", uploadedUrl as string);
      const res = await page.request.get(uploadedUrl as string);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/png");
      await page.reload();
      await expect(page.locator('img[alt="头像预览"]')).toHaveAttribute("src", uploadedUrl as string);

      // 恢复默认头像
      await page.getByRole("button", { name: /恢复默认头像/ }).click();
      await expect(page.getByText("已恢复默认头像。")).toBeVisible({ timeout: 20_000 });
      const cleared = await db.query('SELECT image FROM "User" WHERE email = $1', [email]);
      expect(cleared.rows[0]?.image).toBeNull();
      await expect(page.locator('img[alt="头像预览"]')).toHaveCount(0);
    } finally {
      await db.query('DELETE FROM "User" WHERE email = $1', [email]);
      if (uploadedUrl) {
        const fileName = path.basename(uploadedUrl);
        await fs.unlink(path.join(process.cwd(), "public", "uploads", fileName)).catch(() => {});
      }
    }
  });
});
