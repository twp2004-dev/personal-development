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

  test("页脚微信与 QQ 悬停浮出二维码，点击进入对应二维码页面", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    const wechat = footer.getByRole("link", { name: /微信/ });
    const qq = footer.getByRole("link", { name: /QQ/ });
    await expect(wechat).toHaveAttribute("href", "/contact/wechat");
    await expect(qq).toHaveAttribute("href", "/contact/qq");

    const wxPop = wechat.locator('[data-qr-popover="wechat"]');
    await expect(wxPop).toBeHidden();
    await wechat.hover();
    await expect(wxPop).toBeVisible();
    expect((await wxPop.innerText()).trim()).toBe("");
    const wxImg = wxPop.locator("img");
    await expect(wxImg).toHaveAttribute("src", "/contact/wechat-qr.png");
    expect(await wxImg.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(833);
    // 弹出动画结束后二维码应为 168×168，避免受缩放过渡中间帧影响。
    await expect.poll(async () => Math.round((await wxImg.boundingBox())?.width ?? 0)).toBe(168);
    await expect.poll(async () => Math.round((await wxImg.boundingBox())?.height ?? 0)).toBe(168);

    await wechat.click();
    await page.waitForURL("**/contact/wechat");
    await expect(page.getByRole("heading", { level: 1, name: "微信二维码" })).toBeVisible();
    const wxPageImg = page.locator('main img[src="/contact/wechat-qr.png"]');
    await expect(wxPageImg).toBeVisible();
    expect(await wxPageImg.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(833);
    await expect(page.locator("main")).not.toContainText("田行德朗");
    await expect(page.locator("main")).not.toContainText("扫二维码，添加我为朋友");

    await page.goto("/");
    const qqPop = qq.locator('[data-qr-popover="qq"]');
    await expect(qqPop).toBeHidden();
    await qq.hover();
    await expect(qqPop).toBeVisible();
    expect((await qqPop.innerText()).trim()).toBe("");
    const qqImg = qqPop.locator("img");
    await expect(qqImg).toHaveAttribute("src", "/contact/qq-qr.png");
    expect(await qqImg.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1020);
    await expect(qqImg).toHaveCSS("width", "168px");

    await qq.click();
    await page.waitForURL("**/contact/qq");
    await expect(page.getByRole("heading", { level: 1, name: "QQ 二维码" })).toBeVisible();
    const qqPageImg = page.locator('main img[src="/contact/qq-qr.png"]');
    await expect(qqPageImg).toBeVisible();
    expect(await qqPageImg.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1020);
    await expect(page.locator("main")).not.toContainText("不想被408");
    await expect(page.locator("main")).not.toContainText("加我为好友");
    await expect(page.locator("main")).not.toContainText("扫一扫");
  });
});
