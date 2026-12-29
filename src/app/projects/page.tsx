import type { Metadata } from "next";
import Link from "next/link";
import { Code2, FolderGit2, Mail } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";
import { ProjectCard } from "@/components/project-card";
import { EmptyState } from "@/components/ui/feedback";
import { firstParam, isSafeHttpUrl, pageRange, parsePage } from "@/lib/utils";
import { BreadcrumbPager } from "@/components/breadcrumb-pager";

const PAGE_SIZE = 4;

export const metadata: Metadata = {
  title: "项目",
  description: "独立开发的作品集：从想法到上线的完整项目记录。",
  alternates: { canonical: "/projects" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProjectsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const rawTech = sp.tech;
  const tech = (Array.isArray(rawTech) ? rawTech[0] : rawTech)?.trim().slice(0, 40) ?? "";
  const [allProjects, settings] = await Promise.all([
    prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { likes: true } } },
    }),
    getSiteSettings(),
  ]);

  const categories = Array.from(new Set(allProjects.flatMap((p) => p.techStack))).slice(0, 14);
  const filtered = tech ? allProjects.filter((p) => p.techStack.includes(tech)) : allProjects;
  const { page, skip, total } = pageRange(filtered.length, parsePage(firstParam(sp.page)), PAGE_SIZE);
  const projects = filtered.slice(skip, skip + PAGE_SIZE);
  const email = settings.email?.trim();
  const github = isSafeHttpUrl(settings.githubUrl) ? settings.githubUrl : null;

  return (
    <div className="wrap py-12 sm:py-16">
      <header className="grid gap-8 border-b border-line pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">Works · 作品集</p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl">
            把想法，做成东西。
          </h1>
          <p className="mt-5 text-[0.98rem] leading-8 text-ink-soft">
            这里是我用代码解决真实问题的一些尝试。每一个项目都记录了从构思、设计到上线的过程，包括踩过的坑和做出的取舍。
          </p>
        </div>
        <div className="flex items-center gap-5 text-xs tracking-[0.08em] text-ink-faint">
          <span className="inline-flex items-center gap-1.5"><FolderGit2 className="h-4 w-4" /> {total} 个已发布项目</span>
          <span aria-hidden="true" className="h-4 w-px bg-line" />
          <span className="inline-flex items-center gap-1.5"><Code2 className="h-4 w-4" /> 持续更新</span>
        </div>
      </header>

      {categories.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs tracking-[0.08em] text-ink-faint">常用技术</span>
          <Link
            href="/projects"
            aria-current={tech ? undefined : "page"}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${tech ? "border-line bg-paper-raised text-ink-soft hover:border-accent/40 hover:bg-accent-soft hover:text-accent" : "border-accent/20 bg-accent-soft font-semibold text-accent"}`}
          >
            全部
          </Link>
          {categories.map((item) => (
            <Link
              key={item}
              href={`/projects?tech=${encodeURIComponent(item)}`}
              aria-current={tech === item ? "page" : undefined}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${tech === item ? "border-accent/20 bg-accent-soft font-semibold text-accent" : "border-line bg-paper-raised text-ink-soft hover:border-accent/40 hover:bg-accent-soft hover:text-accent"}`}
            >
              {item}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-10">
        {projects.length > 0 ? (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index + skip} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FolderGit2 className="h-5 w-5" />}
            title="项目正在整理中"
            description={tech ? `暂时没有使用「${tech}」的已发布项目，换个技术栈看看吧。` : "作品集暂时还没有公开的项目。先去看看文章吧，那里同样记录了很多实践。"}
            action={<Link href={tech ? "/projects" : "/blog"} className="glass-btn inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover">{tech ? "查看全部项目" : "阅读文章"}</Link>}
          />
        )}
        {projects.length > 0 && (
          <div className="mt-10">
            <BreadcrumbPager
              crumbs={[{ label: "首页", href: "/" }, { label: "项目作品", href: "/projects" }, ...(tech ? [{ label: `技术 · ${tech}`, href: `/projects?tech=${encodeURIComponent(tech)}` }] : [])]}
              label={tech ? `技术 · ${tech}` : "项目作品"}
              page={page}
              total={total}
              pageSize={PAGE_SIZE}
              basePath="/projects"
              query={{ tech: tech || undefined }}
            />
          </div>
        )}
      </div>

      <section className="relative mt-20 overflow-hidden rounded-[28px] border border-line/80 bg-accent-soft/55 px-7 py-10 sm:px-10 sm:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-paper-raised/70 blur-2xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-paper/70 blur-2xl" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-accent">Let&apos;s build something</p>
            <h2 className="mt-3 font-serif text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl">有有趣的想法，或者想聊聊技术？</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-ink-soft">无论是项目合作、技术交流，还是对我的文章有不同看法，都欢迎写信给我。</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {email && (
              <a href={`mailto:${email}`} className="glass-btn inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover">
                <Mail className="h-4 w-4" /> 写封邮件
              </a>
            )}
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="glass-btn inline-flex h-11 items-center gap-2 rounded-full bg-paper-raised/60 px-5 text-sm font-semibold text-ink transition-colors hover:text-accent">
                GitHub
              </a>
            )}
            <Link href="/about" className="glass-btn inline-flex h-11 items-center gap-2 rounded-full bg-paper-raised/60 px-5 text-sm font-semibold text-ink transition-colors hover:text-accent">
              关于我
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}