import type { Metadata, Viewport } from "next";
import "@fontsource-variable/noto-serif-sc";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCurrentUser } from "@/lib/auth-guard";
import { getSiteSettings } from "@/lib/settings";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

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
    { media: "(prefers-color-scheme: light)", color: "#f4f0e7" },
    { media: "(prefers-color-scheme: dark)", color: "#151512" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([getCurrentUser(), getSiteSettings()]);
  const headerUser = user
    ? { id: user.id, name: user.name, email: user.email, role: user.role }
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
      </body>
    </html>
  );
}
