import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Heart } from "lucide-react";
import { GithubIcon } from "@/components/github-icon";
import { cn } from "@/lib/utils";
import { POST_COVERS } from "@/components/post-card";

export type ProjectCardData = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string | null;
  techStack: string[];
  featured: boolean;
  demoUrl?: string | null;
  repoUrl?: string | null;
  _count?: { likes: number };
};

export function ProjectCard({ project, index = 0 }: { project: ProjectCardData; index?: number }) {
  const cover = project.coverImage || POST_COVERS[(index + 1) % POST_COVERS.length];
  return (
    <article
      className={cn(
        "glass group card-lift reveal relative flex flex-col overflow-hidden",
        index === 1 && "reveal-1",
        index === 2 && "reveal-2",
      )}
    >
      <Link href={`/projects/${project.slug}`} aria-label={project.title} className="cover-zoom relative block aspect-[16/9] overflow-hidden border-b border-line/60">
        <Image
          src={cover}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-raised/90 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-soft backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {String(index + 1).padStart(2, "0")}
        </span>
        {project.featured && (
          <span className="absolute right-4 top-4 rounded-full border border-accent/15 bg-accent-soft px-2.5 py-1 text-[0.66rem] font-semibold tracking-[0.08em] text-accent">
            精选作品
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-[1.4rem] font-bold leading-snug tracking-tight text-ink">
          <Link href={`/projects/${project.slug}`} className="transition-colors group-hover:text-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-2 text-[0.9rem] leading-7 text-ink-soft">{project.summary}</p>

        {project.techStack.length > 0 && (
          <div className="mb-6 mt-4 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 5).map((tech) => (
              <span key={tech} className="rounded-full border border-line bg-paper/80 px-2.5 py-0.5 text-[0.7rem] font-medium text-ink-soft">
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-line/80 pt-4">
          <div className="flex items-center gap-3 text-[0.75rem] text-ink-faint">
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" /> {project._count?.likes ?? 0}
            </span>
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" aria-label="源码仓库" className="transition-colors hover:text-accent">
                <GithubIcon className="h-3.5 w-3.5" />
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" aria-label="在线演示" className="transition-colors hover:text-accent">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-[0.8rem] font-semibold text-ink transition-colors hover:text-accent">
            查看项目
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
