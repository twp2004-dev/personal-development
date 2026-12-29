import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, FolderGit2, Layers } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-guard";
import { sanitizeContentHtml } from "@/lib/sanitize";
import { absoluteUrl, formatDate, isSafeHttpUrl, initials } from "@/lib/utils";
import { POST_COVERS } from "@/components/post-card";
import { ProjectCard } from "@/components/project-card";
import { ProjectLikeButton } from "@/components/project-like-button";

type Props = { params: Promise<{ slug: string }> };

async function getPublishedProject(slug: string) {
  return prisma.project.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { author: { select: { id: true, name: true, bio: true } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!project) return { title: "项目未找到" };
  const image = absoluteUrl(project.coverImage || POST_COVERS[1]);
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      url: absoluteUrl(`/projects/${project.slug}`),
      publishedTime: project.createdAt.toISOString(),
      modifiedTime: project.updatedAt.toISOString(),
      images: [{ url: image, width: 1200, height: 675, alt: project.title }],
    },
    twitter: { card: "summary_large_image", title: project.title, description: project.summary, images: [image] },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) notFound();

  const user = await getCurrentUser();
  const [likeCount, liked, more] = await Promise.all([
    prisma.like.count({ where: { targetType: "PROJECT", projectId: project.id } }),
    user ? prisma.like.findFirst({ where: { userId: user.id, targetType: "PROJECT", projectId: project.id }, select: { id: true } }) : null,
    prisma.project.findMany({
      where: { status: "PUBLISHED", id: { not: project.id } },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      take: 2,
      include: { _count: { select: { likes: true } } },
    }),
  ]);

  const cover = project.coverImage || POST_COVERS[1];
  const safeHtml = sanitizeContentHtml(project.contentHtml);
  const demoUrl = project.demoUrl && isSafeHttpUrl(project.demoUrl) ? project.demoUrl : null;
  const repoUrl = project.repoUrl && isSafeHttpUrl(project.repoUrl) ? project.repoUrl : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.summary,
    dateCreated: (project.startedAt ?? project.createdAt).toISOString(),
    dateModified: project.updatedAt.toISOString(),
    author: { "@type": "Person", name: project.author.name, url: absoluteUrl("/about") },
    programmingLanguage: project.techStack,
    codeRepository: repoUrl ?? undefined,
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(`/projects/${project.slug}`) },
    image: absoluteUrl(cover),
  };
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd }} />
      <article className="pb-16 pt-9 sm:pt-12">
        <header className="wrap">
          <Link href="/projects" className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] text-ink-faint transition-colors hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5" /> 返回作品集
          </Link>

          <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow">Project · 项目</span>
                {project.featured && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-[0.06em] text-accent">精选作品</span>}
              </div>
              <h1 className="mt-4 text-balance font-serif text-[2.3rem] font-bold leading-[1.18] tracking-tight text-ink sm:text-5xl lg:text-[3.3rem]">
                {project.title}
              </h1>
              <p className="mt-5 max-w-2xl font-serif text-[1.08rem] leading-9 text-ink-soft sm:text-[1.15rem]">{project.summary}</p>
            </div>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
              <div className="bg-paper-raised p-4">
                <dt className="text-[0.68rem] tracking-[0.12em] text-ink-faint">状态</dt>
                <dd className="mt-1.5 inline-flex items-center gap-1.5 font-serif text-base font-bold text-ink"><span className="h-1.5 w-1.5 rounded-full bg-forest" /> 已发布</dd>
              </div>
              <div className="bg-paper-raised p-4">
                <dt className="text-[0.68rem] tracking-[0.12em] text-ink-faint">开始时间</dt>
                <dd className="mt-1.5 font-serif text-base font-bold text-ink">{project.startedAt ? formatDate(project.startedAt, "short") : "—"}</dd>
              </div>
              <div className="col-span-2 bg-paper-raised p-4">
                <dt className="text-[0.68rem] tracking-[0.12em] text-ink-faint">作者</dt>
                <dd className="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft font-serif text-[0.65rem] text-accent">{initials(project.author.name)}</span>
                  {project.author.name}
                </dd>
              </div>
            </dl>
          </div>

          {(demoUrl || repoUrl) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {demoUrl && (
                <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="glass-btn inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover">
                  <ExternalLink className="h-4 w-4" /> 访问在线演示
                </a>
              )}
              {repoUrl && (
                <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="glass-btn inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-paper-raised/60 px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-accent-soft/50 hover:text-accent">
                  <GithubIcon className="h-4 w-4" /> 查看源码
                </a>
              )}
            </div>
          )}
        </header>

        <div className="wrap mt-10">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-paper-deep sm:aspect-[2/1]">
            <Image src={cover} alt={`《${project.title}》项目封面`} fill priority sizes="(min-width: 1240px) 1160px, 100vw" className="object-cover" />
          </div>
        </div>

        <div className="wrap mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-ink">项目背后的故事</h2>
            <div className="prose-editorial mt-6">
              {safeHtml ? (
                <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
              ) : (
                <p>{project.summary}</p>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {project.techStack.length > 0 && (
              <div className="rounded-2xl border border-line bg-paper-raised p-6">
                <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-ink"><Layers className="h-4 w-4 text-accent" /> 技术栈</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span key={tech} className="rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-medium text-ink-soft">{tech}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-line bg-paper-raised p-6">
              <p className="eyebrow">Support</p>
              <p className="mt-3 font-serif text-lg font-bold leading-snug text-ink">觉得这个项目有意思？</p>
              <p className="mt-1.5 text-sm leading-7 text-ink-soft">点个喜欢，让作者知道它被看见了。</p>
              <div className="mt-4">
                <ProjectLikeButton projectId={project.id} initialLiked={Boolean(liked)} initialLikes={likeCount} />
              </div>
            </div>

            {project.author.bio && (
              <div className="rounded-2xl border border-line bg-paper-raised p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft font-serif text-sm font-semibold text-accent">{initials(project.author.name)}</span>
                  <div>
                    <p className="font-serif text-base font-bold text-ink">{project.author.name}</p>
                    <p className="text-xs text-ink-faint">项目作者</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-7 text-ink-soft">{project.author.bio}</p>
              </div>
            )}
          </aside>
        </div>

        <div className="wrap mt-14">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper-deep/50 px-6 py-5">
            <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-accent">
              <FolderGit2 className="h-4 w-4" /> 查看全部项目
            </Link>
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors hover:text-accent">
              去读读开发笔记 <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="border-t border-line bg-paper-deep/40 py-14 sm:py-16">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">More works</p>
                <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink">更多项目</h2>
              </div>
              <Link href="/projects" className="link-underline shrink-0 text-sm font-semibold text-ink hover:text-accent">全部项目 →</Link>
            </div>
            <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
              {more.map((item, index) => (
                <ProjectCard key={item.id} project={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}