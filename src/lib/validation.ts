import { z } from "zod";
import { isSafeAssetUrl, isSafeHttpUrl } from "@/lib/utils";

const slugField = z
  .string()
  .trim()
  .max(100, "链接标识不能超过 100 个字符")
  .optional()
  .default("");

const optionalAsset = z
  .string()
  .trim()
  .max(500, "图片地址过长")
  .refine((v) => v === "" || isSafeAssetUrl(v), "图片地址必须为站内路径或 http(s) 链接")
  .optional()
  .default("");

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, "链接过长")
  .refine((v) => v === "" || isSafeHttpUrl(v), "链接必须以 http:// 或 https:// 开头")
  .optional()
  .default("");

export const loginSchema = z.object({
  email: z.string().trim().min(1, "请输入邮箱").max(254).email("请输入有效的邮箱地址").transform((v) => v.toLowerCase()),
  password: z.string().min(1, "请输入密码").max(72, "密码过长"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "昵称至少 2 个字符").max(30, "昵称最多 30 个字符"),
  email: z.string().trim().min(1, "请输入邮箱").max(254).email("请输入有效的邮箱地址").transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "密码至少 8 位")
    .max(72, "密码最多 72 位")
    .regex(/[A-Za-z]/, "密码需要包含字母")
    .regex(/\d/, "密码需要包含数字"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "昵称至少 2 个字符").max(30, "昵称最多 30 个字符"),
  bio: z.string().trim().max(280, "个人简介最多 280 个字符").optional().default(""),
});

export const avatarSchema = z.object({
  image: optionalAsset,
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "请输入当前密码").max(72),
    newPassword: z
      .string()
      .min(8, "新密码至少 8 位")
      .max(72, "新密码最多 72 位")
      .regex(/[A-Za-z]/, "新密码需要包含字母")
      .regex(/\d/, "新密码需要包含数字"),
    confirmPassword: z.string().min(1, "请再次输入新密码"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "两次输入的新密码不一致",
    path: ["confirmPassword"],
  });

export const postStatusEnum = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const projectStatusEnum = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

const contentJsonField = z.string().max(600_000, "正文内容过长").optional().default("");

export const postSchema = z.object({
  title: z.string().trim().min(2, "标题至少 2 个字符").max(120, "标题最多 120 个字符"),
  slug: slugField,
  excerpt: z.string().trim().min(10, "摘要至少 10 个字符").max(300, "摘要最多 300 个字符"),
  coverImage: optionalAsset,
  categoryId: z.string().trim().max(64).optional().default(""),
  tags: z.string().trim().max(200, "标签总长度不能超过 200 个字符").optional().default(""),
  status: postStatusEnum,
  featured: z.coerce.boolean().optional().default(false),
  contentHtml: z.string().min(1, "正文不能为空").max(400_000, "正文内容过长"),
  contentJson: contentJsonField,
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "项目名称至少 2 个字符").max(120, "项目名称最多 120 个字符"),
  slug: slugField,
  summary: z.string().trim().min(10, "项目简介至少 10 个字符").max(400, "项目简介最多 400 个字符"),
  coverImage: optionalAsset,
  techStack: z.string().trim().max(200, "技术栈总长度不能超过 200 个字符").optional().default(""),
  demoUrl: optionalHttpUrl,
  repoUrl: optionalHttpUrl,
  status: projectStatusEnum,
  featured: z.coerce.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  startedAt: z
    .string()
    .trim()
    .regex(/^$|^\d{4}-\d{2}-\d{2}$/, "开始日期格式应为 YYYY-MM-DD")
    .optional()
    .default(""),
  contentHtml: z.string().min(1, "项目介绍不能为空").max(400_000, "内容过长"),
  contentJson: contentJsonField,
});

export const commentSchema = z.object({
  postId: z.string().min(1).max(64),
  parentId: z.string().max(64).optional().default(""),
  content: z.string().trim().min(2, "评论至少 2 个字符").max(1000, "评论最多 1000 个字符"),
});

export const reportSchema = z.object({
  commentId: z.string().min(1).max(64),
  reason: z.enum(["spam", "abuse", "offtopic", "other"]),
  detail: z.string().trim().max(300, "补充说明最多 300 个字符").optional().default(""),
});

export const categorySchema = z.object({
  name: z.string().trim().min(1, "请输入分类名称").max(30, "分类名称最多 30 个字符"),
  slug: z.string().trim().max(100, "链接标识过长").optional().default(""),
  description: z.string().trim().max(200, "分类描述最多 200 个字符").optional().default(""),
});

export const tagSchema = z.object({
  name: z.string().trim().min(1, "请输入标签名称").max(24, "标签名称最多 24 个字符"),
  slug: z.string().trim().max(100, "链接标识过长").optional().default(""),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1, "请输入站点名称").max(30, "站点名称最多 30 个字符"),
  tagline: z.string().trim().max(80, "副标题最多 80 个字符").optional().default(""),
  siteDescription: z.string().trim().max(300, "站点描述最多 300 个字符").optional().default(""),
  heroKicker: z.string().trim().max(60, "眉题最多 60 个字符").optional().default(""),
  heroTitle: z.string().trim().min(2, "首页主标题至少 2 个字符").max(80, "首页主标题最多 80 个字符"),
  heroDescription: z.string().trim().max(300, "首页介绍最多 300 个字符").optional().default(""),
  authorName: z.string().trim().min(1, "请输入作者名称").max(30, "作者名称最多 30 个字符"),
  authorBio: z.string().trim().max(500, "作者简介最多 500 个字符").optional().default(""),
  authorLocation: z.string().trim().max(50, "所在地最多 50 个字符").optional().default(""),
  aboutContent: z.string().trim().max(8000, "关于页内容最多 8000 个字符").optional().default(""),
  email: z.union([z.literal(""), z.string().trim().email("请输入有效的邮箱地址")]).optional().default(""),
  emailSecondary: z.union([z.literal(""), z.string().trim().email("请输入有效的备用邮箱地址")]).optional().default(""),
  githubUrl: optionalHttpUrl,
  twitterUrl: optionalHttpUrl,
  footerText: z.string().trim().max(160, "页脚文案最多 160 个字符").optional().default(""),
});

export const roleUpdateSchema = z.object({
  userId: z.string().min(1).max(64),
  role: z.enum(["USER", "ADMIN"]),
});

export type FieldErrors = Record<string, string[] | undefined>;

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
