import { describe, expect, it } from "vitest";
import { isValidSlug, normalizeSlug, slugifyTitle } from "@/lib/slug";
describe("slug helpers", () => {
  it("normalizes latin text", () => {
    expect(normalizeSlug("  Hello, World! Cafe  ")).toBe("hello-world-cafe");
    expect(normalizeSlug("---")).toBe("");
  });
  it("transliterates chinese titles into pinyin", () => {
    const slug = slugifyTitle("个人博客的设计思考");
    expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(slug.length).toBeGreaterThan(8);
  });
  it("falls back for symbol-only titles", () => {
    const slug = slugifyTitle("！！！");
    expect(slug.startsWith("post-")).toBe(true);
    expect(isValidSlug(slug)).toBe(true);
  });
  it("validates slug shape", () => {
    expect(isValidSlug("hello-world-2")).toBe(true);
    expect(isValidSlug("Hello")).toBe(false);
    expect(isValidSlug("-bad")).toBe(false);
    expect(isValidSlug("double--dash")).toBe(false);
    expect(isValidSlug("a".repeat(101))).toBe(false);
  });
});
