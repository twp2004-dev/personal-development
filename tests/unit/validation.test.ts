import { describe, expect, it } from "vitest";
import { commentSchema, loginSchema, passwordChangeSchema, postSchema, projectSchema, registerSchema, reportSchema, zodFieldErrors } from "@/lib/validation";
const basePost = { title: "一篇测试文章", slug: "", excerpt: "这是一段足够长的摘要内容。", coverImage: "", categoryId: "", tags: "", status: "DRAFT", featured: false, contentHtml: "<p>正文</p>", contentJson: "" };
const baseProject = { title: "测试项目", slug: "", summary: "这是一段足够长的项目简介。", coverImage: "", techStack: "Next.js", demoUrl: "", repoUrl: "", status: "DRAFT", featured: false, sortOrder: "0", startedAt: "", contentHtml: "<p>项目介绍</p>", contentJson: "" };
describe("auth schemas", () => {
  it("normalizes login email and requires password", () => {
    const result = loginSchema.safeParse({ email: "  Reader@Example.COM ", password: "secret" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("reader@example.com");
    expect(loginSchema.safeParse({ email: "reader@example.com", password: "" }).success).toBe(false);
  });
  it("enforces password strength on registration", () => {
    expect(registerSchema.safeParse({ name: "小明", email: "a@b.com", password: "Abcd1234" }).success).toBe(true);
    expect(registerSchema.safeParse({ name: "小明", email: "a@b.com", password: "abcdefgh" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "小明", email: "a@b.com", password: "12345678" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "小明", email: "a@b.com", password: "Abc123" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "x", email: "a@b.com", password: "Abcd1234" }).success).toBe(false);
  });
  it("checks password confirmation", () => {
    const mismatch = passwordChangeSchema.safeParse({ currentPassword: "OldPass123", newPassword: "NewPass123", confirmPassword: "Other123" });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) expect(zodFieldErrors(mismatch.error).confirmPassword).toBeTruthy();
    expect(passwordChangeSchema.safeParse({ currentPassword: "OldPass123", newPassword: "NewPass123", confirmPassword: "NewPass123" }).success).toBe(true);
  });
});
describe("content schemas", () => {
  it("accepts a valid post and trims fields", () => {
    const result = postSchema.safeParse({ ...basePost, title: "  测试标题  " });
    expect(result.success).toBe(true);
    if (result.success) { expect(result.data.title).toBe("测试标题"); expect(result.data.featured).toBe(false); }
  });
  it("rejects bad post input", () => {
    expect(postSchema.safeParse({ ...basePost, title: "x" }).success).toBe(false);
    expect(postSchema.safeParse({ ...basePost, excerpt: "太短" }).success).toBe(false);
    expect(postSchema.safeParse({ ...basePost, contentHtml: "" }).success).toBe(false);
    expect(postSchema.safeParse({ ...basePost, status: "DELETED" }).success).toBe(false);
  });
  it("only allows safe cover image URLs", () => {
    expect(postSchema.safeParse({ ...basePost, coverImage: "/covers/paper.svg" }).success).toBe(true);
    expect(postSchema.safeParse({ ...basePost, coverImage: "https://cdn.example.com/a.png" }).success).toBe(true);
    expect(postSchema.safeParse({ ...basePost, coverImage: "javascript:alert(1)" }).success).toBe(false);
    expect(postSchema.safeParse({ ...basePost, coverImage: "//evil.example/a.png" }).success).toBe(false);
    expect(postSchema.safeParse({ ...basePost, coverImage: "data:image/png;base64,abc" }).success).toBe(false);
  });
  it("validates project links, order and date format", () => {
    expect(projectSchema.safeParse({ ...baseProject, sortOrder: "3", startedAt: "2026-01-15" }).success).toBe(true);
    expect(projectSchema.safeParse({ ...baseProject, demoUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...baseProject, repoUrl: "ftp://example.com/repo" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...baseProject, sortOrder: "-1" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...baseProject, sortOrder: "10000" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...baseProject, startedAt: "2026/01/15" }).success).toBe(false);
  });
  it("validates comments and reports", () => {
    expect(commentSchema.safeParse({ postId: "p1", content: "写得很清楚，感谢分享。" }).success).toBe(true);
    expect(commentSchema.safeParse({ postId: "p1", content: "a" }).success).toBe(false);
    expect(commentSchema.safeParse({ postId: "", content: "写得很清楚，感谢分享。" }).success).toBe(false);
    expect(reportSchema.safeParse({ commentId: "c1", reason: "spam", detail: "" }).success).toBe(true);
    expect(reportSchema.safeParse({ commentId: "c1", reason: "unknown" }).success).toBe(false);
  });
});
