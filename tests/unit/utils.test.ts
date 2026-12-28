import { describe, expect, it } from "vitest";
import { estimateReadingTime, firstParam, formatDate, initials, isSafeAssetUrl, isSafeHttpUrl, pageRange, parsePage, stripHtml, truncate } from "@/lib/utils";
describe("pagination helpers", () => {
  it("parses page numbers defensively", () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage("3")).toBe(3);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("-4")).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("999999999")).toBe(100000);
    expect(parsePage(["2", "5"])).toBe(2);
    expect(firstParam(["a", "b"])).toBe("a");
  });
  it("computes ranges and clamps pages", () => {
    expect(pageRange(23, 2, 9)).toEqual({ total: 23, page: 2, pageSize: 9, totalPages: 3, skip: 9 });
    expect(pageRange(23, 99, 9)).toMatchObject({ page: 3, skip: 18 });
    expect(pageRange(0, 1, 9)).toMatchObject({ page: 1, totalPages: 1, skip: 0 });
  });
});
describe("URL guards", () => {
  it("accepts only http(s) absolute URLs", () => {
    expect(isSafeHttpUrl("https://example.com/a")).toBe(true);
    expect(isSafeHttpUrl("http://example.com")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,hi")).toBe(false);
    expect(isSafeHttpUrl("/relative")).toBe(false);
    expect(isSafeHttpUrl("not a url")).toBe(false);
  });
  it("accepts site-relative assets but blocks protocol-relative URLs", () => {
    expect(isSafeAssetUrl("/uploads/a.png")).toBe(true);
    expect(isSafeAssetUrl("https://example.com/a.png")).toBe(true);
    expect(isSafeAssetUrl("//evil.example/a.png")).toBe(false);
    expect(isSafeAssetUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeAssetUrl("data:image/png;base64,abc")).toBe(false);
  });
});
describe("text helpers", () => {
  it("strips HTML and decodes common entities", () => {
    const text = stripHtml("<h2>标题</h2><p>a &amp; b</p><script>alert(1)</script><p>下一段</p>");
    expect(text).not.toContain("<");
    expect(text).toContain("标题");
    expect(text).toContain("a & b");
    expect(text).not.toContain("alert");
  });
  it("estimates reading time with a one-minute minimum", () => {
    expect(estimateReadingTime("")).toBe(1);
    expect(estimateReadingTime("字".repeat(300))).toBe(1);
    expect(estimateReadingTime("字".repeat(601))).toBe(3);
  });
  it("truncates and formats dates in Asia/Shanghai", () => {
    expect(truncate("hello world", 5)).toBe("hell…");
    expect(truncate("short", 10)).toBe("short");
    expect(formatDate(null)).toBe("未发布");
    expect(formatDate(new Date("2026-12-28T16:30:00Z"))).toBe("2026年12月29日");
    expect(initials("林墨")).toBe("林墨");
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("  ")).toBe("?");
  });
});
