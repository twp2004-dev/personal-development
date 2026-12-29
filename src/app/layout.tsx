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
    { media: "(prefers-color-scheme: light)", color: "#F3F8FD" },
    { media: "(prefers-color-scheme: dark)", color: "#0C1A2B" },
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
      </body>
    </html>
  );
}
