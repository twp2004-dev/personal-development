import { expect, test } from "@playwright/test";
import { ADMIN, cleanupE2eData, closePool, getPool, loginAs, uniqueSuffix } from "./helpers";

async function findRow(table: "Post" | "Project", title: string) {
  const result = await getPool().query<{ id: string; slug: string }>(`SELECT id, slug FROM "${table}" WHERE title = $1 LIMIT 1`, [title]);
  return result.rows[0] ?? null;
}

test.describe("后台内容管理", () => {
  test.afterAll(async () => {
    await cleanupE2eData();
    await closePool();
  });

  test("管理员可预览、发布、编辑并删除文章", async ({ page }) => {
    const suffix = uniqueSuffix();
    const title = `E2E-测试文章-${suffix}`;
    const marker = `端到端测试写入的正文段落 ${suffix}`;
    const updatedMarker = `修改后的补充内容 ${suffix}`;

    await loginAs(page, ADMIN.email, ADMIN.password);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "写作与运营概览" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "后台导航" })).toContainText("站点设置");

    await page.goto("/dashboard/posts/new");
    await page.locator("#post-title").fill(title);
    await page.locator("#post-excerpt").fill("这是一篇由端到端测试自动创建的摘要，用于验证文章发布流程是否可靠。");
    await page.locator("#post-status").selectOption("PUBLISHED");
    await page.locator("#post-tags").fill("e2e-test");
    const editor = page.locator(".tiptap");
    await editor.click();
    await page.keyboard.type(marker);
    await expect(page.locator('input[name="contentHtml"]')).toHaveValue(new RegExp(suffix));

    await page.getByRole("button", { name: "预览" }).click();
    const dialog = page.getByRole("dialog", { name: "文章预览" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("端到端测试写入的正文段落");
    await dialog.getByRole("button", { name: "关闭预览" }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "保存并发布" }).click();
    await page.waitForURL(/\/dashboard\/posts\/[^/]+\/edit\?saved=1/);
    await expect(page.getByText(/文章已保存并已发布/)).toBeVisible();

    const created = await findRow("Post", title);
    expect(created, "文章应写入数据库").toBeTruthy();
    const slug = created!.slug;
    expect(slug).toMatch(/^[a-z0-9-]+$/);

    await page.goto(`/blog/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByText(marker)).toBeVisible();

    await page.goto(`/search?q=${suffix}`);
    await expect(page.getByRole("link", { name: new RegExp(suffix) }).first()).toBeVisible();

    await page.goto(`/dashboard/posts/${created!.id}/edit`);
    await expect(page.locator("#post-title")).toHaveValue(title);
    await editor.click();
    await page.keyboard.press("Control+End");
    await page.keyboard.type(" " + updatedMarker);
    await page.getByRole("button", { name: "保存并发布" }).click();
    await page.waitForURL(/saved=1/);
    await expect(page.getByText(/文章已保存并已发布/)).toBeVisible();
    await page.goto(`/blog/${slug}`);
    await expect(page.getByText(updatedMarker)).toBeVisible();

    await page.goto(`/dashboard/posts?q=${suffix}`);
    const row = page.locator("li").filter({ hasText: title });
    await expect(row).toHaveCount(1);
    page.once("dialog", (dialog) => dialog.accept());
    await row.getByRole("button", { name: "删除" }).click();
    await expect.poll(async () => findRow("Post", title)).toBeNull();
    await page.goto(`/blog/${slug}`);
    await expect(page.getByRole("heading", { name: "这一页，走丢了。" })).toBeVisible();
  });

  test("管理员可创建并发布项目，前台可筛选与访问", async ({ page }) => {
    const suffix = uniqueSuffix();
    const title = `E2E-测试项目-${suffix}`;
    const slugSuffix = suffix;
    const stack = `E2E-${suffix}`;
    const marker = `这是端到端测试写入的项目介绍 ${suffix}`;

    await loginAs(page, ADMIN.email, ADMIN.password);
    await page.goto("/dashboard/projects/new");
    await page.locator("#project-title").fill(title);
    await page.locator("#project-summary").fill("这是一个由端到端测试自动创建的项目简介，用来验证项目从后台到前台的完整流程。");
    await page.locator("#project-stack").fill(`${stack}, Next.js`);
    await page.locator("#project-status").selectOption("PUBLISHED");
    const editor = page.locator(".tiptap");
    await editor.click();
    await page.keyboard.type(marker);
    await expect(page.locator('input[name="contentHtml"]')).toHaveValue(new RegExp(suffix));

    await page.getByRole("button", { name: "预览" }).click();
    const dialog = page.getByRole("dialog", { name: "项目预览" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("这是端到端测试写入的项目介绍");
    await dialog.getByRole("button", { name: "关闭预览" }).click();

    await page.getByRole("button", { name: "保存项目" }).click();
    await page.waitForURL(/\/dashboard\/projects\/[^/]+\/edit\?saved=1/);
    const created = await findRow("Project", title);
    expect(created, "项目应写入数据库").toBeTruthy();
    const slug = created!.slug;
    expect(slug).toMatch(/^[a-z0-9-]+$/);

    await page.goto(`/projects/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByText(marker)).toBeVisible();

    await page.goto(`/projects?tech=${encodeURIComponent(stack)}`);
    await expect(page.getByRole("link", { name: new RegExp(suffix) }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Doodle UI/ })).toHaveCount(0);

    await page.goto(`/dashboard/projects?q=${slugSuffix}`);
    const row = page.locator("li").filter({ hasText: title });
    await expect(row).toHaveCount(1);
    page.once("dialog", (dialog) => dialog.accept());
    await row.getByRole("button", { name: "删除" }).click();
    await expect.poll(async () => findRow("Project", title)).toBeNull();
    await page.goto(`/projects/${slug}`);
    await expect(page.getByRole("heading", { name: "这一页，走丢了。" })).toBeVisible();
  });
});
