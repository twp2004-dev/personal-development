"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { normalizePlainText, sanitizeContentHtml } from "@/lib/sanitize";
import { stripHtml } from "@/lib/utils";
import { projectSchema, projectStatusEnum, zodFieldErrors } from "@/lib/validation";
import { slugifyTitle } from "@/lib/slug";
import { parseEditorJson } from "@/lib/content";
import { parseStack, resolveUniqueSlug } from "@/lib/post-helpers";
import { writeAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";
import type { ProjectStatus } from "@/generated/prisma/client";

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidateProject(slug: string, id: string) {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  revalidatePath(`/dashboard/projects/${id}/edit`);
  revalidatePath("/search");
}

export async function saveProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  const raw = {
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    summary: str(formData, "summary"),
    coverImage: str(formData, "coverImage"),
    techStack: str(formData, "techStack"),
    demoUrl: str(formData, "demoUrl"),
    repoUrl: str(formData, "repoUrl"),
    status: str(formData, "status"),
    sortOrder: str(formData, "sortOrder") || "0",
    startedAt: str(formData, "startedAt"),
    contentHtml: str(formData, "contentHtml"),
    contentJson: str(formData, "contentJson"),
  };
  const featured = formData.get("featured") === "on" || formData.get("featured") === "true";
  const values = { ...raw, featured: featured ? "true" : "" };

  const parsed = projectSchema.safeParse({ ...raw, featured });
  if (!parsed.success) {
    return { error: "请检查表单中标红的字段。", fieldErrors: zodFieldErrors(parsed.error), values };
  }
  const data = parsed.data;

  const cleanHtml = sanitizeContentHtml(data.contentHtml);
  const text = normalizePlainText(stripHtml(cleanHtml), 200_000);
  const hasImage = /<img\b/i.test(cleanHtml);
  if (!text && !hasImage) {
    return { error: "项目介绍不能为空。", fieldErrors: { contentHtml: "项目介绍不能为空" }, values };
  }
  const contentJson = parseEditorJson(data.contentJson, text);

  const existing = id
    ? await prisma.project.findUnique({ where: { id }, select: { id: true, slug: true } })
    : null;
  if (id && !existing) return { error: "项目不存在或已被删除。" };

  const explicitSlug = data.slug.trim().length > 0;
  const desired = explicitSlug ? slugifyTitle(data.slug) : slugifyTitle(data.title);
  const slug = await resolveUniqueSlug(
    (candidate) => prisma.project.findUnique({ where: { slug: candidate }, select: { id: true } }),
    desired,
    id || undefined,
    !explicitSlug,
  );
  if (!slug) return { error: "该链接标识已被使用，请更换一个。", fieldErrors: { slug: "该链接标识已被使用" }, values };

  const techStack = parseStack(data.techStack);
  const startedAt = data.startedAt ? new Date(`${data.startedAt}T00:00:00+08:00`) : null;
  if (startedAt && Number.isNaN(startedAt.getTime())) {
    return { error: "开始日期格式不正确。", fieldErrors: { startedAt: "请使用 YYYY-MM-DD 格式" }, values };
  }

  const payload = {
    title: data.title,
    slug,
    summary: data.summary,
    coverImage: data.coverImage || null,
    techStack,
    demoUrl: data.demoUrl || null,
    repoUrl: data.repoUrl || null,
    status: data.status as ProjectStatus,
    featured: data.featured,
    sortOrder: data.sortOrder,
    startedAt,
    contentJson,
    contentHtml: cleanHtml,
    plainText: text,
  };

  const saved = await prisma.$transaction(async (tx) => {
    let projectId = id;
    if (id) {
      await tx.project.update({ where: { id }, data: payload });
    } else {
      const created = await tx.project.create({ data: { ...payload, authorId: admin.id }, select: { id: true } });
      projectId = created.id;
    }
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: id ? "project.update" : "project.create",
        entityType: "Project",
        entityId: projectId,
        meta: { slug, status: data.status, title: data.title },
      },
    });
    return projectId;
  });

  if (existing && existing.slug !== slug) revalidatePath(`/projects/${existing.slug}`);
  revalidateProject(slug, saved);
  redirect(`/dashboard/projects/${saved}/edit?saved=1`);
}

export async function updateProjectStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  const statusParsed = projectStatusEnum.safeParse(str(formData, "status"));
  if (!id || !statusParsed.success) return;
  const existing = await prisma.project.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) return;
  await prisma.project.update({ where: { id }, data: { status: statusParsed.data } });
  await writeAudit({ actorId: admin.id, action: "project.status", entityType: "Project", entityId: id, meta: { status: statusParsed.data } });
  revalidateProject(existing.slug, id);
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  if (!id) return;
  const existing = await prisma.project.findUnique({ where: { id }, select: { id: true, slug: true, title: true } });
  if (!existing) return;
  await prisma.project.delete({ where: { id } });
  await writeAudit({ actorId: admin.id, action: "project.delete", entityType: "Project", entityId: id, meta: { slug: existing.slug, title: existing.title } });
  revalidateProject(existing.slug, id);
  redirect(`/dashboard/projects?deleted=${encodeURIComponent(existing.title)}`);
}
