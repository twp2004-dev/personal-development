import type { Prisma } from "@/generated/prisma/client";

type MinimalNode = { type?: string; [key: string]: unknown };

/** 将纯文本转换为 Tiptap 的段落文档，兜底处理缺失或损坏的 contentJson。 */
export function docFromText(text: string): Prisma.InputJsonValue {
  const paragraphs = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ type: "paragraph", content: [{ type: "text", text: line }] }));
  return {
    type: "doc",
    content: paragraphs.length > 0 ? paragraphs : [{ type: "paragraph" }],
  } as Prisma.InputJsonValue;
}

/** 只接受合法的 Tiptap 文档 JSON，其他内容一律由纯文本重建，避免向数据库写入任意 JSON。 */
export function parseEditorJson(raw: string | null | undefined, plainText: string): Prisma.InputJsonValue {
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed) &&
        (parsed as MinimalNode).type === "doc" &&
        Array.isArray((parsed as MinimalNode).content)
      ) {
        return parsed as Prisma.InputJsonValue;
      }
    } catch {
      // 忽略损坏的 JSON，使用纯文本兜底
    }
  }
  return docFromText(plainText);
}

export function textFromRawInput(raw: FormDataEntryValue | null | undefined, max = 400_000): string {
  return typeof raw === "string" ? raw.slice(0, max) : "";
}
