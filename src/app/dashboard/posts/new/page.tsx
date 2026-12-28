import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PostEditor } from "@/components/dashboard/post-editor";

export const metadata: Metadata = { title: "写新文章" };

export default async function NewPostPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <PostEditor
      categories={categories}
      saved={false}
      initial={{
        title: "", slug: "", excerpt: "", coverImage: "", categoryId: "", tags: "", status: "DRAFT", featured: false,
        contentHtml: "", contentJson: "",
      }}
    />
  );
}
