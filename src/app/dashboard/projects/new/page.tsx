import type { Metadata } from "next";
import { ProjectEditor } from "@/components/dashboard/project-editor";

export const metadata: Metadata = { title: "新建项目" };

export default function NewProjectPage() {
  return (
    <ProjectEditor
      saved={false}
      initial={{
        title: "", slug: "", summary: "", coverImage: "", techStack: "", demoUrl: "", repoUrl: "",
        status: "DRAFT", sortOrder: 0, startedAt: "", featured: false, contentHtml: "", contentJson: "",
      }}
    />
  );
}
