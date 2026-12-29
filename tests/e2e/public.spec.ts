import { expect, test } from "@playwright/test";

test.describe("公开站点", () => {
  test("首页展示品牌、精选文章与项目", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await expect(page).toHaveTitle(/杨桃coding/);
    // 首页主标题可在后台「站点设置」中修改，这里只断言标题存在且非空。
    const heroTitle = page.getByRole("heading", { level: 1 }).first();
    await expect(heroTitle).toBeVisible();
    await expect(heroTitle).not.toHaveText("");
    await expect(page.getByRole("navigation", { name: "主导航" })).toContainText("文章");
    await expect(page.getByText("最近写下的")).toBeVisible();
    await expect(page.getByRole("heading", { name: "把想法做成作品" })).toBeVisible();
    await expect(page.locator("body")).toContainText("从零搭建这个博客");
    expect(errors).toEqual([]);
  });

  test("文章列表、归档与文章详情可访问", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("所有文章");
    const firstPost = page.locator("article a").first();
    await expect(firstPost).toBeVisible();
    await page.goto("/categories/engineering");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("工程实践");
    await expect(page.locator("article").first()).toBeVisible();
    await page.goto("/tags/typescript");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("TypeScript");
    await page.goto("/blog/build-a-blog-with-nextjs-16");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("从零搭建这个博客");
    await expect(page.locator("article").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /喜欢/ })).toBeVisible();
    await expect(page.locator("#comments")).toBeVisible();
  });

  test("草稿不可从公开路由访问", async ({ page }) => {
    await page.goto("/blog/weekly-notes-2026-winter");
    await expect(page.getByRole("heading", { name: "这一页，走丢了。" })).toBeVisible();
    await page.goto("/projects/quiet-timer");
    await expect(page.getByRole("heading", { name: "这一页，走丢了。" })).toBeVisible();
  });

  test("项目页支持技术栈筛选", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("把想法，做成东西");
    await expect(page.getByRole("link", { name: /墨记/ }).first()).toBeVisible();
    await page.getByRole("link", { name: "React", exact: true }).click();
    await expect(page).toHaveURL(/tech=React/);
    await expect(page.getByRole("link", { name: /Doodle UI/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /墨记/ })).toHaveCount(0);
    await page.goto("/projects?tech=" + encodeURIComponent("不存在的技术"));
    await expect(page.getByText("暂时没有使用「不存在的技术」的已发布项目")).toBeVisible();
  });

  test("站内搜索命中文章并展示空状态", async ({ page }) => {
    await page.goto("/search?q=Tiptap");
    await expect(page.getByRole("link", { name: /用 Tiptap 做一个刚好的富文本编辑器/ }).first()).toBeVisible();
    await page.goto("/search?q=zzzz-no-such-content-zzzz");
    await expect(page.getByText("没有找到相关内容")).toBeVisible();
  });

  test("关于页、登录页与注册页正常渲染", async ({ page }) => {
    await page.goto("/about");
    // 作者姓名可在后台「站点设置」修改，这里只断言页面渲染出了非空的作者标题。
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("");
    await page.goto("/login");
    await expect(page.locator("#login-email")).toBeVisible();
    await page.goto("/register");
    await expect(page.locator("#register-email")).toBeVisible();
  });

  test("sitemap 与 robots 只公开已发布内容", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("/blog/build-a-blog-with-nextjs-16");
    expect(xml).not.toContain("weekly-notes-2026-winter");
    expect(xml).not.toContain("quiet-timer");
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const text = await robots.text();
    expect(text).toContain("Sitemap:");
  });

  test("未登录访问后台会跳转到登录页", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/);
    await expect(page.locator("#login-email")).toBeVisible();
  });
});