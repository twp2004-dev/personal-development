"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { normalizePlainText, sanitizeContentHtml } from "@/lib/sanitize";
import { stripHtml, estimateReadingTime } from "@/lib/utils";
import { postSchema, zodFieldErrors, postStatusEnum } from "@/lib/validation";
import { slugifyTitle } from "@/lib/slug";
import { parseEditorJson } from "@/lib/content";
import { parseTagNames, resolveUniqueSlug, tagSlugFromName } from "@/lib/post-helpers";
import { writeAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";
import type { PostStatus } from "@/generated/prisma/client";

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidatePost(slug: string, id: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/categories");
  revalidatePath("/tags");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/posts");
  revalidatePath(`/dashboard/posts/${id}/edit`);
  revalidatePath("/profile");
}

export async function savePostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  const raw = {
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    excerpt: str(formData, "excerpt"),
    coverImage: str(formData, "coverImage"),
    categoryId: str(formData, "categoryId"),
    tags: str(formData, "tags"),
    status: str(formData, "status"),
    contentHtml: str(formData, "contentHtml"),
    contentJson: str(formData, "contentJson"),
  };
  const featured = formData.get("featured") === "on" || formData.get("featured") === "true";
  const values = { ...raw, featured: featured ? "true" : "" };

  const parsed = postSchema.safeParse({ ...raw, featured });
  if (!parsed.success) {
    return { error: "请检查表单中标红的字段。", fieldErrors: zodFieldErrors(parsed.error), values };
  }
  const data = parsed.data;

  const cleanHtml = sanitizeContentHtml(data.contentHtml);
  const text = normalizePlainText(stripHtml(cleanHtml), 200_000);
  const hasImage = /<img\b/i.test(cleanHtml);
  if (!text && !hasImage) {
    return { error: "正文不能为空。", fieldErrors: { contentHtml: "正文不能为空" }, values };
  }
  const contentJson = parseEditorJson(data.contentJson, text);
  const readingTime = estimateReadingTime(text);

  const existing = id
    ? await prisma.post.findUnique({ where: { id }, select: { id: true, slug: true, publishedAt: true } })
    : null;
  if (id && !existing) return { error: "文章不存在或已被删除。" };

  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
    if (!category) return { error: "所选分类不存在。", fieldErrors: { categoryId: "所选分类不存在" }, values };
  }

  const explicitSlug = data.slug.trim().length > 0;
  const desired = explicitSlug ? slugifyTitle(data.slug) : slugifyTitle(data.title);
  const slug = await resolveUniqueSlug(
    (candidate) => prisma.post.findUnique({ where: { slug: candidate }, select: { id: true } }),
    desired,
    id || undefined,
    !explicitSlug,
  );
  if (!slug) {
    return { error: "该链接标识已被使用，请更换一个。", fieldErrors: { slug: "该链接标识已被使用" }, values };
  }

  const tagNames = parseTagNames(data.tags);
  const publishedAt = data.status === "PUBLISHED" ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null;

  const saved = await prisma.$transaction(async (tx) => {
    const tagIds: string[] = [];
    for (const name of tagNames) {
      const base = tagSlugFromName(name);
      const tag = await tx.tag.upsert({
        where: { slug: base },
        update: {},
        create: { name, slug: base },
        select: { id: true },
      });
      tagIds.push(tag.id);
    }
    const payload = {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      coverImage: data.coverImage || null,
      categoryId: data.categoryId || null,
      status: data.status as PostStatus,
      featured: data.featured,
      readingTime,
      contentJson,
      contentHtml: cleanHtml,
      plainText: text,
      publishedAt,
    };
    const tagLinks = tagIds.map((tagId) => ({ tagId }));
    let postId = id;
    if (id) {
      // PostTag rows only exist on update, so nested deleteMany is not valid on create.
      await tx.post.update({ where: { id }, data: { ...payload, tags: { deleteMany: {}, create: tagLinks } } });
    } else {
      const created = await tx.post.create({ data: { ...payload, authorId: admin.id, tags: { create: tagLinks } }, select: { id: true } });
      postId = created.id;
    }
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: id ? "post.update" : "post.create",
        entityType: "Post",
        entityId: postId,
        meta: { slug, status: data.status, title: data.title },
      },
    });
    return postId;
  });

  if (existing && existing.slug !== slug) revalidatePath(`/blog/${existing.slug}`);
  revalidatePath("/search");
  revalidatePost(slug, saved);
  redirect(`/dashboard/posts/${saved}/edit?saved=1`);
}

export async function updatePostStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  const statusParsed = postStatusEnum.safeParse(str(formData, "status"));
  if (!id || !statusParsed.success) return;
  const existing = await prisma.post.findUnique({ where: { id }, select: { id: true, slug: true, publishedAt: true } });
  if (!existing) return;
  await prisma.post.update({
    where: { id },
    data: {
      status: statusParsed.data,
      publishedAt: statusParsed.data === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
    },
  });
  await writeAudit({ actorId: admin.id, action: "post.status", entityType: "Post", entityId: id, meta: { status: statusParsed.data } });
  revalidatePost(existing.slug, id);
  revalidatePath("/search");
  revalidatePath(`/blog/${existing.slug}`);
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const admin = await requireAdminAction();
  const id = str(formData, "id");
  if (!id) return;
  const existing = await prisma.post.findUnique({ where: { id }, select: { id: true, slug: true, title: true } });
  if (!existing) return;
  await prisma.post.delete({ where: { id } });
  await writeAudit({ actorId: admin.id, action: "post.delete", entityType: "Post", entityId: id, meta: { slug: existing.slug, title: existing.title } });
  revalidatePost(existing.slug, id);
  revalidatePath("/search");
  redirect(`/dashboard/posts?deleted=${encodeURIComponent(existing.title)}`);
}
