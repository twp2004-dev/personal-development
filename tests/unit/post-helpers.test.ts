import { describe, expect, it } from "vitest";
import { parseStack, parseTagNames, resolveUniqueSlug, tagSlugFromName } from "@/lib/post-helpers";
describe("parseTagNames and parseStack", () => {
  it("splits, deduplicates case-insensitively and preserves order", () => {
    expect(parseTagNames("Next.js，Next.js、 TypeScript; 随笔\n设计，next.js")).toEqual(["Next.js", "TypeScript", "随笔", "设计"]);
    expect(parseStack("React, Tailwind CSS, react")).toEqual(["React", "Tailwind CSS"]);
  });
  it("respects limits", () => {
    expect(parseTagNames("a,b,c,d,e", 3)).toEqual(["a", "b", "c"]);
    expect(parseTagNames(" , ， , ")).toEqual([]);
    expect(parseStack("a,b,c", 2)).toEqual(["a", "b"]);
  });
});
describe("resolveUniqueSlug", () => {
  it("returns desired slug when free", async () => {
    expect(await resolveUniqueSlug(async () => null, "hello-world", undefined, false)).toBe("hello-world");
  });
  it("allows keeping the same slug while editing same record", async () => {
    expect(await resolveUniqueSlug(async () => ({ id: "own-id" }), "hello-world", "own-id", false)).toBe("hello-world");
  });
  it("rejects duplicate manual slug", async () => {
    expect(await resolveUniqueSlug(async () => ({ id: "other-id" }), "hello-world", "own-id", false)).toBeNull();
  });
  it("auto-generates a different slug on conflict", async () => {
    const taken = new Set(["hello-world"]);
    const slug = await resolveUniqueSlug(async (candidate) => (taken.has(candidate) ? { id: "other-id" } : null), "hello-world", undefined, true);
    expect(slug).not.toBeNull();
    expect(slug?.startsWith("hello-world-")).toBe(true);
  });
  it("builds tag slugs with a fallback", () => {
    expect(tagSlugFromName("Next.js")).toBe("next-js");
    expect(tagSlugFromName("！！！").startsWith("tag-")).toBe(true);
  });
});
