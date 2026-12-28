import { expect, test } from "@playwright/test";
import { ADMIN, cleanupE2eData, closePool, expectEventually, getPool, loginAs, registerUser, uniqueSuffix } from "./helpers";

test.describe("读者互动与评论审核", () => {
  test.afterAll(async () => {
    await cleanupE2eData();
    await closePool();
  });

  test("注册后可以点赞、收藏、评论，管理员审核后公开", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const email = `reader-${suffix}@e2e.example.com`;
    const name = `测试读者${suffix.slice(0, 4)}`;
    const password = "E2ePass1234";
    const marker = `E2E-COMMENT-${suffix} 这篇关于全栈实践的分享写得很清楚。`;

    await registerUser(page, name, email, password);
    await expect(page).toHaveURL(/welcome=1/);
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();

    const postUrl = "/blog/build-a-blog-with-nextjs-16";
    await page.goto(postUrl);

    const like = page.getByRole("button", { name: /^喜欢/ });
    await expect(like).toHaveAttribute("aria-pressed", "false");
    await like.click();
    await expect(page.getByRole("button", { name: /已喜欢/ })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "收藏文章" }).click();
    await expect(page.getByRole("button", { name: "已收藏" })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/profile");
    await expect(page.getByRole("link", { name: /从零搭建这个博客/ }).first()).toBeVisible();

    await page.goto(postUrl);
    await page.locator("#comment-root").fill(marker);
    await page.getByRole("button", { name: "发表评论" }).click();
    await expect(page.getByText("评论已提交，审核通过后会公开展示。")).toBeVisible();
    await expect(page.locator("#comments li").filter({ hasText: marker })).toHaveCount(0);

    const findComment = async (status: string) => {
      const result = await getPool().query<{ id: string; status: string }>('SELECT id, status FROM "Comment" WHERE content LIKE $1 AND status = $2 LIMIT 1', [`%${marker}%`, status]);
      return result.rows[0] ?? null;
    };
    const pending = await expectEventually(() => findComment("PENDING"), "新评论应处于待审核状态");

    const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
    const adminContext = await browser.newContext({ baseURL, locale: "zh-CN" });
    const adminPage = await adminContext.newPage();
    await loginAs(adminPage, ADMIN.email, ADMIN.password);
    await adminPage.goto("/dashboard/comments?tab=PENDING");
    const row = adminPage.locator("li").filter({ hasText: marker });
    await expect(row).toHaveCount(1);
    await row.getByRole("button", { name: "通过并公开" }).click();
    await expectEventually(
      async () => {
        const result = await getPool().query<{ status: string }>('SELECT status FROM "Comment" WHERE id = $1', [pending.id]);
        return result.rows[0]?.status === "APPROVED" ? result.rows[0] : null;
      },
      "管理员通过后评论应变为 APPROVED",
    );
    await page.goto(postUrl);
    await expect(page.locator("#comments li").filter({ hasText: marker })).toBeVisible();

    // 管理员在后台永久删除评论后，前台不再展示，数据库记录也被移除（含级联清理）。
    await adminPage.goto("/dashboard/comments?tab=APPROVED");
    const approvedRow = adminPage.locator("li").filter({ hasText: marker });
    await expect(approvedRow).toHaveCount(1);
    adminPage.once("dialog", (dialog) => dialog.accept());
    await approvedRow.getByRole("button", { name: "删除", exact: true }).click();
    await expectEventually(
      async () => {
        const result = await getPool().query('SELECT id FROM "Comment" WHERE id = $1', [pending.id]);
        return result.rowCount === 0 ? true : null;
      },
      "管理员删除后评论应被永久移除",
    );
    await adminContext.close();
    await page.reload();
    await expect(page.locator("#comments li").filter({ hasText: marker })).toHaveCount(0);

    await page.getByRole("button", { name: /已喜欢/ }).click();
    await expect(page.getByRole("button", { name: /^喜欢/ })).toHaveAttribute("aria-pressed", "false");
  });
});
