import { describe, expect, it } from "vitest";
import { normalizePlainText, sanitizeContentHtml } from "@/lib/sanitize";
describe("sanitizeContentHtml", () => {
  it("removes scripts, iframes and event handlers", () => {
    const dirty = '<p onclick="alert(1)">Hello</p><script>alert("xss")</script><iframe src="https://evil.example"></iframe><img src="/covers/paper.svg" onerror="alert(2)" alt="cover">';
    const clean = sanitizeContentHtml(dirty);
    expect(clean).toContain("<p>Hello</p>");
    expect(clean).not.toContain("script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("iframe");
    expect(clean).toContain("alt=\"cover\"");
    expect(clean).toContain("src=");
  });
  it("blocks javascript and data protocols", () => {
    const dirty = '<a href="javascript:alert(1)">bad</a><img src="data:image/svg+xml;base64,PHN2Zz4="><a href="//evil.example/x">proto</a>';
    const clean = sanitizeContentHtml(dirty);
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("data:image");
    expect(clean).not.toContain("//evil.example");
  });
  it("keeps rich-text markup and marks external links", () => {
    const html = '<h2>Title</h2><p><strong>bold</strong> <em>italic</em></p><blockquote><p>quote</p></blockquote><pre><code>x = 1</code></pre><hr><a href="https://example.com">out</a><a href="mailto:hi@example.com">mail</a>';
    const clean = sanitizeContentHtml(html);
    expect(clean).toContain("<h2>Title</h2>");
    expect(clean).toContain("<strong>bold</strong>");
    expect(clean).toContain("<blockquote>");
    expect(clean).toContain("<pre><code>x = 1</code></pre>");
    expect(clean).toContain('href="https://example.com" target="_blank" rel="noopener noreferrer nofollow"');
    expect(clean).toContain('href="mailto:hi@example.com" rel="nofollow"');
  });
  it("handles empty input", () => {
    expect(sanitizeContentHtml("")).toBe("");
    expect(sanitizeContentHtml("   ")).toBe("");
  });
});
describe("normalizePlainText", () => {
  it("strips control characters, normalizes newlines and trims", () => {
    expect(normalizePlainText("  a\u0000b\u0007c\r\nd  ")).toBe("abc\nd");
  });
  it("truncates to the maximum length", () => {
    expect(normalizePlainText("abcdef", 3)).toBe("abc");
  });
});
