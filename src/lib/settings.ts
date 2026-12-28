import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";

export const DEFAULT_SETTINGS = {
  siteName: "杨桃coding",
  tagline: "写代码，也写生活。",
  siteDescription: "一个独立开发者的个人博客：记录工程实践、审美思考与正在构建的小产品。",
  heroKicker: "独立开发者的思考与作品",
  heroTitle: "在代码与生活之间，留下一些思考。",
  heroDescription: "这里记录我如何把想法做成产品：技术笔记、设计随笔、以及那些仍在生长的项目。",
  authorName: "林墨",
  authorBio: "独立开发者，关注 Web 产品、设计工程与写作。相信好的软件既要有用，也要有温度。",
  authorLocation: "中国 · 远程",
  aboutContent:
    "你好，我是林墨，一名独立开发者。\n\n我写这个博客，是为了把那些做完就忘的项目重新讲清楚，也把读过的书、踩过的坑和偶尔闪现的念头留在这里。\n\n我关心的问题是：如何把复杂的技术做成简单的体验？一个人能做出怎样的产品？以及，在效率至上的时代，我们是否还愿意慢下来写好一段文字。\n\n如果你对这里的内容感兴趣，欢迎在文章下留言，或者给我写信。",
  email: "2162603266@qq.com",
  emailSecondary: "tianweiping052@gmail.com",
  githubUrl: "https://github.com/twp2004-dev",
  twitterUrl: "",
  footerText: "© 2026 杨桃coding · 用文字记录，用代码实现。",
} as const;

export type SiteSettings = Record<keyof typeof DEFAULT_SETTINGS, string>;
export type SettingKey = keyof typeof DEFAULT_SETTINGS;

const KEYS = Object.keys(DEFAULT_SETTINGS) as SettingKey[];

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const settings: SiteSettings = { ...DEFAULT_SETTINGS };
  try {
    const rows = await prisma.setting.findMany({ where: { key: { in: KEYS } } });
    for (const row of rows) {
      if (row.key in settings) settings[row.key as SettingKey] = row.value;
    }
  } catch (error) {
    console.error("读取站点设置失败，已回退默认值：", error);
  }
  return settings;
});
