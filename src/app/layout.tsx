import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCurrentUser } from "@/lib/auth-guard";
import { getSiteSettings } from "@/lib/settings";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

// 顶部导航的快捷抽屉：脚本放在页面末尾的 IIFE 里，只负责切换 .is-menu 与无障碍状态；
// 抽屉里的导航与账号入口都是服务端渲染好的真实链接，禁用脚本时页面依然完整可用。
const NAVBAR_SCRIPT = "  (() => {\n    const closeAll = () => {\n      document.querySelectorAll(\".c-web-navbar.is-menu\").forEach((nav) => {\n        nav.classList.remove(\"is-menu\");\n        const ham = nav.querySelector(\".nb-ham\");\n        if (ham) {\n          ham.setAttribute(\"aria-expanded\", \"false\");\n          ham.setAttribute(\"aria-label\", \"打开菜单\");\n        }\n      });\n    };\n    document.addEventListener(\"click\", (event) => {\n      const node = event.target instanceof Element ? event.target : null;\n      if (node) {\n        const nav = node.closest(\".c-web-navbar\");\n        if (!nav) { closeAll(); return; }\n        const ham = node.closest(\".nb-ham\");\n        if (ham && nav.contains(ham)) {\n          const open = !nav.classList.contains(\"is-menu\");\n          nav.classList.toggle(\"is-menu\", open);\n          ham.setAttribute(\"aria-expanded\", String(open));\n          ham.setAttribute(\"aria-label\", open ? \"关闭菜单\" : \"打开菜单\");\n          return;\n        }\n        if (node.closest(\"a[href]\") && nav.contains(node.closest(\"a[href]\"))) closeAll();\n        return;\n      }\n    });\n    document.addEventListener(\"keydown\", (event) => {\n      if (event.key === \"Escape\") closeAll();\n    });\n    window.addEventListener(\"popstate\", closeAll);\n  })();";

// 面包屑分页的即时反馈：点击页码/上一页/下一页时先更新高亮与「第 a - b 条 共 n 条」，真实跳转仍由链接完成。
// 与导航脚本一样以 IIFE 放在页面末尾，不进入组件目录，也不依赖任何前端框架运行时。
const PAGER_SCRIPT = "  (() => {\n    document.addEventListener(\"click\", (event) => {\n      const node = event.target instanceof Element ? event.target : null;\n      const link = node ? node.closest(\".c-web-pagination a.pg-num, .c-web-pagination a.pg-btn\") : null;\n      if (!link) return;\n      const root = link.closest(\".c-web-pagination\");\n      if (!root) return;\n      const total = Number(root.dataset.total) || 0;\n      const per = Number(root.dataset.per) || 10;\n      const pages = Math.max(1, Math.ceil(total / per));\n      const current = Number(root.dataset.page) || 1;\n      const target = link.matches(\".pg-num\") ? Number(link.dataset.page) : current + Number(link.dataset.d || 0);\n      if (!Number.isFinite(target) || target < 1 || target > pages || target === current) return;\n      root.dataset.page = String(target);\n      root.querySelectorAll(\".pg-num\").forEach((item) => {\n        const on = Number(item.dataset.page) === target;\n        item.classList.toggle(\"is-on\", on);\n        if (on) item.setAttribute(\"aria-current\", \"page\");\n        else item.removeAttribute(\"aria-current\");\n      });\n      const info = root.querySelector(\".pg-info span\");\n      if (info) {\n        if (total <= 0) info.textContent = \"共 0 条\";\n        else {\n          const first = (target - 1) * per + 1;\n          const last = Math.min(total, target * per);\n          info.textContent = \"第 \" + first + \" - \" + last + \" 条 共 \" + total + \" 条\";\n        }\n      }\n    });\n  })();"

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: `${settings.siteName} · ${settings.tagline}`,
      template: `%s · ${settings.siteName}`,
    },
    description: settings.siteDescription,
    applicationName: settings.siteName,
    authors: [{ name: settings.authorName }],
    creator: settings.authorName,
    openGraph: {
      type: "website",
      locale: "zh_CN",
      siteName: settings.siteName,
      title: `${settings.siteName} · ${settings.tagline}`,
      description: settings.siteDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.siteName} · ${settings.tagline}`,
      description: settings.siteDescription,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EAF0F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1622" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([getCurrentUser(), getSiteSettings()]);
  const headerUser = user
    ? { id: user.id, name: user.name, email: user.email, role: user.role, image: user.image }
    : null;

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <a href="#main" className="skip-link">
            跳到主要内容
          </a>
          <SiteHeader user={headerUser} siteName={settings.siteName} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter settings={settings} />
        </ThemeProvider>
        <script id="web-navbar-motion" dangerouslySetInnerHTML={{ __html: NAVBAR_SCRIPT }} />
        <script id="web-pagination-motion" dangerouslySetInnerHTML={{ __html: PAGER_SCRIPT }} />
      </body>
    </html>
  );
}
