"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-guard";
import { commentSchema, reportSchema, zodFieldErrors } from "@/lib/validation";
import { normalizePlainText } from "@/lib/sanitize";
import { consumeRateLimit } from "@/lib/rate-limit";
import { writeAudit } from "@/lib/audit";
import type { ActionState, ToggleResult } from "@/lib/action-state";

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createCommentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const raw = {
    postId: str(formData, "postId"),
    parentId: str(formData, "parentId"),
    content: str(formData, "content"),
  };
  if (!user) {
    return { error: "请先登录后再发表评论。", values: { content: raw.content } };
  }

  const parsed = commentSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "请检查评论内容。", fieldErrors: zodFieldErrors(parsed.error), values: { content: raw.content } };
  }
  const content = normalizePlainText(parsed.data.content, 1000);
  if (content.length < 2) {
    return { error: "评论至少需要 2 个字符。", fieldErrors: { content: "评论至少 2 个字符" }, values: { content: raw.content } };
  }
  if ((content.match(/https?:\/\//gi) ?? []).length > 2) {
    return { error: "评论中的链接过多，请精简后再提交。", values: { content: raw.content } };
  }

  // 反垃圾：同一用户 10 分钟内最多发表 5 条评论。
  const limit = consumeRateLimit(`comment:${user.id}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return { error: `评论太频繁，请 ${limit.retryAfterSeconds} 秒后再试。`, values: { content: raw.content } };
  }

  const post = await prisma.post.findFirst({
    where: { id: parsed.data.postId, status: "PUBLISHED" },
    select: { id: true, slug: true },
  });
  if (!post) return { error: "文章不存在或尚未发布。" };

  let parentId: string | null = null;
  if (parsed.data.parentId) {
    const parent = await prisma.comment.findUnique({
      where: { id: parsed.data.parentId },
      select: { id: true, postId: true, status: true, parentId: true },
    });
    if (!parent || parent.postId !== post.id || parent.status !== "APPROVED") {
      return { error: "回复的评论不存在或已被隐藏。" };
    }
    // 回复只保留两级结构：回复某条回复时挂到它的顶层父评论下。
    parentId = parent.parentId ?? parent.id;
  }

  const duplicate = await prisma.comment.findFirst({
    where: {
      authorId: user.id,
      postId: post.id,
      content,
      createdAt: { gte: new Date(Date.now() - 60_000) },
    },
    select: { id: true },
  });
  if (duplicate) return { error: "你刚刚已经发送过相同内容，请勿重复提交。" };

  const autoApproved = user.role === "ADMIN";
  const comment = await prisma.comment.create({
    data: {
      content,
      status: autoApproved ? "APPROVED" : "PENDING",
      postId: post.id,
      authorId: user.id,
      parentId,
    },
    select: { id: true },
  });
  await writeAudit({ actorId: user.id, action: "comment.create", entityType: "Comment", entityId: comment.id, meta: { postId: post.id } });
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/dashboard/comments");
  return {
    ok: true,
    success: autoApproved ? "评论已发表。" : "评论已提交，审核通过后会公开展示。",
  };
}

export async function toggleLikeAction(targetType: "POST" | "PROJECT", targetId: string): Promise<ToggleResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "请先登录后再点赞。" };
  if ((targetType !== "POST" && targetType !== "PROJECT") || typeof targetId !== "string" || !targetId || targetId.length > 64) {
    return { ok: false, error: "参数不正确。" };
  }

  let slug = "";
  if (targetType === "POST") {
    const post = await prisma.post.findFirst({ where: { id: targetId, status: "PUBLISHED" }, select: { slug: true } });
    if (!post) return { ok: false, error: "文章不存在或尚未发布。" };
    slug = post.slug;
  } else {
    const project = await prisma.project.findFirst({ where: { id: targetId, status: "PUBLISHED" }, select: { slug: true } });
    if (!project) return { ok: false, error: "项目不存在或尚未发布。" };
    slug = project.slug;
  }

  const scope = { userId: user.id, targetType, ...(targetType === "POST" ? { postId: targetId } : { projectId: targetId }) };
  let active: boolean;
  const removed = await prisma.like.deleteMany({ where: scope });
  if (removed.count > 0) {
    active = false;
  } else {
    try {
      await prisma.like.create({
        data: {
          userId: user.id,
          targetType,
          postId: targetType === "POST" ? targetId : null,
          projectId: targetType === "PROJECT" ? targetId : null,
        },
      });
      active = true;
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") active = true;
      else throw error;
    }
  }
  const count = await prisma.like.count({ where: { targetType, ...(targetType === "POST" ? { postId: targetId } : { projectId: targetId }) } });
  revalidatePath(targetType === "POST" ? `/blog/${slug}` : `/projects/${slug}`);
  revalidatePath("/profile");
  return { ok: true, active, count };
}

export async function toggleBookmarkAction(postId: string): Promise<ToggleResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "请先登录后再收藏。" };
  if (typeof postId !== "string" || !postId || postId.length > 64) return { ok: false, error: "参数不正确。" };
  const post = await prisma.post.findFirst({ where: { id: postId, status: "PUBLISHED" }, select: { slug: true } });
  if (!post) return { ok: false, error: "文章不存在或尚未发布。" };

  let active: boolean;
  const removed = await prisma.bookmark.deleteMany({ where: { userId: user.id, postId } });
  if (removed.count > 0) {
    active = false;
  } else {
    try {
      await prisma.bookmark.create({ data: { userId: user.id, postId } });
      active = true;
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") active = true;
      else throw error;
    }
  }
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/profile");
  return { ok: true, active };
}

export async function reportCommentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "请先登录后再举报评论。" };
  const raw = {
    commentId: str(formData, "commentId"),
    reason: str(formData, "reason"),
    detail: str(formData, "detail"),
  };
  const parsed = reportSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "请选择举报原因并检查补充说明。", fieldErrors: zodFieldErrors(parsed.error) };
  }
  const comment = await prisma.comment.findUnique({
    where: { id: parsed.data.commentId },
    select: { id: true, authorId: true, status: true },
  });
  if (!comment || comment.status === "HIDDEN") return { error: "评论不存在或已被处理。" };
  if (comment.authorId === user.id) return { error: "不能举报自己的评论。" };

  const existing = await prisma.commentReport.findUnique({
    where: { commentId_reporterId: { commentId: comment.id, reporterId: user.id } },
    select: { id: true },
  });
  if (existing) return { ok: true, success: "你已举报过这条评论，管理员会尽快处理。" };

  const report = await prisma.commentReport.create({
    data: {
      commentId: comment.id,
      reporterId: user.id,
      reason: parsed.data.reason,
      detail: parsed.data.detail || null,
    },
    select: { id: true },
  });
  await writeAudit({ actorId: user.id, action: "comment.report", entityType: "CommentReport", entityId: report.id, meta: { commentId: comment.id, reason: parsed.data.reason } });
  revalidatePath("/dashboard/comments");
  return { ok: true, success: "举报已提交，管理员会尽快处理。" };
}
