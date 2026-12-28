import { expect, test } from "@playwright/test";

test.describe("品牌与联系方式", () => {
  test("首页展示杨桃coding品牌、双邮箱与微信/QQ图标", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/杨桃coding/);
    const brand = page.getByRole("link", { name: "杨桃coding 首页" }).first();
    await expect(brand).toBeVisible();
    await expect(brand.locator("svg")).toBeVisible();
    const footer = page.locator("footer");
    await expect(footer).toContainText("杨桃coding");
    const mailLinks = footer.locator('a[href^="mailto:"]');
    await expect(mailLinks).toHaveCount(2);
    await expect(mailLinks.nth(0)).toHaveAttribute("href", "mailto:2162603266@qq.com");
    await expect(mailLinks.nth(0)).toContainText("2162603266@qq.com");
    await expect(mailLinks.nth(1)).toHaveAttribute("href", "mailto:tianweiping052@gmail.com");
    await expect(mailLinks.nth(1)).toContainText("tianweiping052@gmail.com");
    // 两个邮箱上下排列：第二个邮箱的顶部应在第一个邮箱底部之下。
    const firstBox = await mailLinks.nth(0).boundingBox();
    const secondBox = await mailLinks.nth(1).boundingBox();
    expect(firstBox && secondBox && secondBox.y >= firstBox.y + firstBox.height - 1).toBeTruthy();
    await expect(footer.getByText("微信", { exact: true })).toBeVisible();
    await expect(footer.getByText("QQ", { exact: true })).toBeVisible();
    await expect(footer.locator('a[href="https://github.com/twp2004-dev"]')).toBeVisible();
  });

  test("登录与注册表单的字段图标与占位文字不重叠", async ({ page }) => {
    const check = async (selector: string, expectedLeft: number, minRight = 0) => {
      const styles = await page.locator(selector).evaluate((el) => {
        const css = getComputedStyle(el);
        return { left: parseFloat(css.paddingLeft), right: parseFloat(css.paddingRight) };
      });
      expect(styles.left, `${selector} 左侧内边距`).toBeGreaterThanOrEqual(expectedLeft);
      if (minRight) expect(styles.right, `${selector} 右侧内边距`).toBeGreaterThanOrEqual(minRight);
    };

    await page.goto("/login");
    await check("#login-email", 40);
    await check("#login-password", 40, 44);
    await expect(page.locator("#login-email")).toHaveAttribute("placeholder", "you@example.com");
    await expect(page.locator("#login-password")).toHaveAttribute("placeholder", "输入密码");

    await page.goto("/register");
    await check("#register-name", 40);
    await check("#register-email", 40);
    await check("#register-password", 40, 44);
    await check("#register-confirm", 40, 44);
  });
});
