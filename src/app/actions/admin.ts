"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { DEFAULT_SETTINGS, type SettingKey } from "@/lib/settings";
import { categorySchema, tagSchema, settingsSchema, roleUpdateSchema, zodFieldErrors } from "@/lib/validation";
import { slugifyTitle } from "@/lib/slug";
import { writeAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidateContent() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/projects");
  revalidatePath("/search");
  revalidatePath("/dashboard");
}

/* ---------- 评论与举报 ---------- */

export async function setCommentStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const commentId = str(formData, "commentId");
  const status = str(formData, "status");
  if (!commentId || !["PENDING", "APPROVED", "HIDDEN"].includes(status)) return;
  const comment = await prisma.comment.findUnique({ where: { id: commentId }, select: { id: true, post: { select: { slug: true } } } });
  if (!comment) return;
  await prisma.comment.update({ where: { id: commentId }, data: { status: status as "PENDING" | "APPROVED" | "HIDDEN" } });
  await writeAudit({ actorId: admin.id, action: "comment.moderate", entityType: "Comment", entityId: commentId, meta: { status } });
  revalidatePath(`/blog/${comment.post.slug}`);
  revalidatePath("/dashboard/comments");
  revalidatePath("/dashboard");
}

export async function deleteCommentAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const commentId = str(formData, "commentId");
  if (!commentId) return;
  const comment = await prisma.comment.findUnique({ where: { id: commentId }, select: { id: true, post: { select: { slug: true } } } });
  if (!comment) return;
  // 数据库外键已配置级联：回复、举报会随主评论一起删除。
  await prisma.comment.delete({ where: { id: commentId } });
  await writeAudit({ actorId: admin.id, action: "comment.delete", entityType: "Comment", entityId: commentId, meta: { postSlug: comment.post.slug } });
  revalidatePath(`/blog/${comment.post.slug}`);
  revalidatePath("/dashboard/comments");
  revalidatePath("/dashboard");
  revalidatePath("/profile");
}

export async function resolveReportAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const reportId = str(formData, "reportId");
  const decision = str(formData, "decision");
  if (!reportId || (decision !== "HIDE" && decision !== "DISMISS")) return;
  const report = await prisma.commentReport.findUnique({
    where: { id: reportId },
    select: { id: true, commentId: true, comment: { select: { post: { select: { slug: true } } } } },
  });
  if (!report) return;
  await prisma.$transaction(async (tx) => {
    if (decision === "HIDE") {
      await tx.comment.update({ where: { id: report.commentId }, data: { status: "HIDDEN" } });
      await tx.commentReport.updateMany({
        where: { commentId: report.commentId, status: "PENDING" },
        data: { status: "RESOLVED" },
      });
    } else {
      await tx.commentReport.update({ where: { id: report.id }, data: { status: "DISMISSED" } });
    }
    await tx.auditLog.create({
      data: { actorId: admin.id, action: decision === "HIDE" ? "report.hide_comment" : "report.dismiss", entityType: "CommentReport", entityId: report.id, meta: { commentId: report.commentId } },
    });
  });
  revalidatePath(`/blog/${report.comment.post.slug}`);
  revalidatePath("/dashboard/comments");
  revalidatePath("/dashboard");
}

/* ---------- 用户角色 ---------- */

export async function updateUserRoleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const parsed = roleUpdateSchema.safeParse({ userId: str(formData, "userId"), role: str(formData, "role") });
  if (!parsed.success) return { error: "参数不正确。", fieldErrors: zodFieldErrors(parsed.error) };
  const target = await prisma.user.findUnique({ where: { id: parsed.data.userId }, select: { id: true, role: true, email: true } });
  if (!target) return { error: "用户不存在。" };
  if (target.id === admin.id && parsed.data.role !== "ADMIN") {
    return { error: "不能取消自己的管理员身份，请让另一位管理员操作。" };
  }
  if (target.role === "ADMIN" && parsed.data.role === "USER") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) return { error: "站点至少需要保留一位管理员。" };
  }
  if (target.role !== parsed.data.role) {
    await prisma.user.update({ where: { id: target.id }, data: { role: parsed.data.role } });
    await writeAudit({ actorId: admin.id, action: "user.role.update", entityType: "User", entityId: target.id, meta: { from: target.role, to: parsed.data.role, email: target.email } });
    if (target.id === admin.id) {
      revalidatePath("/", "layout");
      return { ok: true, success: "角色已更新。刷新页面后导航栏会按新角色显示。" };
    }
    revalidatePath("/dashboard/users");
  }
  return { ok: true, success: "角色已更新。" };
}

/* ---------- 分类与标签 ---------- */

export async function createCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const raw = { name: str(formData, "name"), slug: str(formData, "slug"), description: str(formData, "description") };
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { error: "请检查输入内容。", fieldErrors: zodFieldErrors(parsed.error), values: raw };
  const slug = slugifyTitle(parsed.data.slug || parsed.data.name);
  const conflict = await prisma.category.findUnique({ where: { slug }, select: { id: true, name: true } });
  if (conflict) {
    return { error: `链接标识「${slug}」已被分类「${conflict.name}」使用，请更换。`, fieldErrors: { slug: "该链接标识已被占用" }, values: raw };
  }
  const created = await prisma.category.create({
    data: { name: parsed.data.name, slug, description: parsed.data.description || null },
    select: { id: true },
  });
  await writeAudit({ actorId: admin.id, action: "category.create", entityType: "Category", entityId: created.id, meta: { name: parsed.data.name, slug } });
  revalidateContent();
  revalidatePath("/dashboard/taxonomy");
  return { ok: true, success: `分类「${parsed.data.name}」已创建。` };
}

export async function updateCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  const raw = { name: str(formData, "name"), slug: str(formData, "slug"), description: str(formData, "description") };
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { error: "请检查输入内容。", fieldErrors: zodFieldErrors(parsed.error), values: { ...raw, id } };
  const existing = await prisma.category.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) return { error: "分类不存在。" };
  const slug = slugifyTitle(parsed.data.slug || parsed.data.name);
  const conflict = await prisma.category.findUnique({ where: { slug }, select: { id: true, name: true } });
  if (conflict && conflict.id !== id) return { error: `链接标识「${slug}」已被使用。`, fieldErrors: { slug: "该链接标识已被占用" }, values: { ...raw, id } };
  await prisma.category.update({ where: { id }, data: { name: parsed.data.name, slug, description: parsed.data.description || null } });
  await writeAudit({ actorId: admin.id, action: "category.update", entityType: "Category", entityId: id, meta: { name: parsed.data.name, slug } });
  if (existing.slug !== slug) revalidatePath(`/categories/${existing.slug}`);
  revalidateContent();
  revalidatePath("/dashboard/taxonomy");
  return { ok: true, success: "分类已更新。" };
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  if (!id) return;
  const existing = await prisma.category.findUnique({ where: { id }, select: { id: true, slug: true, name: true } });
  if (!existing) return;
  // onDelete: SetNull —— 分类下的文章会保留并变为「未分类」。
  await prisma.category.delete({ where: { id } });
  await writeAudit({ actorId: admin.id, action: "category.delete", entityType: "Category", entityId: id, meta: { name: existing.name, slug: existing.slug } });
  revalidateContent();
  revalidatePath(`/categories/${existing.slug}`);
  revalidatePath("/dashboard/taxonomy");
}

export async function createTagAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const raw = { name: str(formData, "name"), slug: str(formData, "slug") };
  const parsed = tagSchema.safeParse(raw);
  if (!parsed.success) return { error: "请检查输入内容。", fieldErrors: zodFieldErrors(parsed.error), values: raw };
  const slug = slugifyTitle(parsed.data.slug || parsed.data.name);
  const conflict = await prisma.tag.findUnique({ where: { slug }, select: { id: true, name: true } });
  if (conflict) return { error: `链接标识「${slug}」已被标签「${conflict.name}」使用。`, fieldErrors: { slug: "该链接标识已被占用" }, values: raw };
  const created = await prisma.tag.create({ data: { name: parsed.data.name, slug }, select: { id: true } });
  await writeAudit({ actorId: admin.id, action: "tag.create", entityType: "Tag", entityId: created.id, meta: { name: parsed.data.name, slug } });
  revalidateContent();
  revalidatePath("/dashboard/taxonomy");
  return { ok: true, success: `标签「${parsed.data.name}」已创建。` };
}

export async function updateTagAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  const raw = { name: str(formData, "name"), slug: str(formData, "slug") };
  const parsed = tagSchema.safeParse(raw);
  if (!parsed.success) return { error: "请检查输入内容。", fieldErrors: zodFieldErrors(parsed.error), values: { ...raw, id } };
  const existing = await prisma.tag.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) return { error: "标签不存在。" };
  const slug = slugifyTitle(parsed.data.slug || parsed.data.name);
  const conflict = await prisma.tag.findUnique({ where: { slug }, select: { id: true, name: true } });
  if (conflict && conflict.id !== id) return { error: `链接标识「${slug}」已被使用。`, fieldErrors: { slug: "该链接标识已被占用" }, values: { ...raw, id } };
  await prisma.tag.update({ where: { id }, data: { name: parsed.data.name, slug } });
  await writeAudit({ actorId: admin.id, action: "tag.update", entityType: "Tag", entityId: id, meta: { name: parsed.data.name, slug } });
  if (existing.slug !== slug) revalidatePath(`/tags/${existing.slug}`);
  revalidateContent();
  revalidatePath("/dashboard/taxonomy");
  return { ok: true, success: "标签已更新。" };
}

export async function deleteTagAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  if (!id) return;
  const existing = await prisma.tag.findUnique({ where: { id }, select: { id: true, slug: true, name: true } });
  if (!existing) return;
  // PostTag 设置 onDelete: Cascade —— 只解除标签与文章的关联，不删除文章。
  await prisma.tag.delete({ where: { id } });
  await writeAudit({ actorId: admin.id, action: "tag.delete", entityType: "Tag", entityId: id, meta: { name: existing.name, slug: existing.slug } });
  revalidateContent();
  revalidatePath(`/tags/${existing.slug}`);
  revalidatePath("/dashboard/taxonomy");
}

/* ---------- 站点设置 ---------- */

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const raw: Record<string, string> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    raw[key] = str(formData, key);
  }
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return { error: "请检查表单中标红的字段。", fieldErrors: zodFieldErrors(parsed.error), values: raw };

  await prisma.$transaction(async (tx) => {
    for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
      const value = parsed.data[key] || "";
      await tx.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
    }
    await tx.auditLog.create({
      data: { actorId: admin.id, action: "settings.update", entityType: "Setting", meta: { keys: Object.keys(DEFAULT_SETTINGS) } },
    });
  });
  revalidatePath("/", "layout");
  revalidateContent();
  return { ok: true, success: "站点设置已保存，并已全站生效。", values: raw };
}
