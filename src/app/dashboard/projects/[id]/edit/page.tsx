import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProjectEditor } from "@/components/dashboard/project-editor";
import { firstParam, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "编辑项目" };

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  const initial = {
    id: project.id,
    title: project.title,
    slug: project.slug,
    summary: project.summary,
    coverImage: project.coverImage ?? "",
    techStack: project.techStack.join(", "),
    demoUrl: project.demoUrl ?? "",
    repoUrl: project.repoUrl ?? "",
    status: project.status,
    sortOrder: project.sortOrder,
    startedAt: project.startedAt ? project.startedAt.toISOString().slice(0, 10) : "",
    featured: project.featured,
    contentHtml: project.contentHtml,
    contentJson: JSON.stringify(project.contentJson ?? {}),
    updatedAt: formatDateTime(project.updatedAt),
  };

  return <ProjectEditor initial={initial} saved={firstParam(sp.saved) === "1"} />;
}
