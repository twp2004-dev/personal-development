import { stripHtml } from "@/lib/utils";

export type TocHeading = { id: string; text: string; level: 2 | 3 };

// 匹配 h2/h3；入参必须是已经过 sanitizeContentHtml 处理的正文 HTML。
const HEADING_PATTERN = /<h([23])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/gi;

/**
 * 为正文中的 h2/h3 注入稳定的锚点 id（section-1、section-2…），
 * 并返回用于渲染目录的标题列表。
 */
export function buildTableOfContents(html: string): { html: string; headings: TocHeading[] } {
  const headings: TocHeading[] = [];
  let headingIndex = 0;
  const htmlWithIds = html.replace(HEADING_PATTERN, (match, levelText: string, inner: string) => {
    const level = levelText === "3" ? 3 : 2;
    const text = stripHtml(inner).replace(/\s+/g, " ").trim();
    if (!text) return match;
    headingIndex += 1;
    const id = `section-${headingIndex}`;
    headings.push({ id, text: text.length > 120 ? `${text.slice(0, 119)}…` : text, level });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  return { html: htmlWithIds, headings };
}
