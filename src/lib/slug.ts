import { pinyin } from "pinyin-pro";

export function normalizeSlug(input: string): string {
  return input
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/g, "");
}

/** 把「中文标题 + English Words」转成可读的 ASCII slug。 */
export function slugifyTitle(title: string): string {
  let source = title.trim();
  if (/[\u3400-\u9fff]/.test(source)) {
    source = pinyin(source, { toneType: "none", type: "array" }).join("-");
  }
  const slug = normalizeSlug(source);
  if (slug) return slug;
  return "post-" + Date.now().toString(36);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 1 && slug.length <= 100;
}
