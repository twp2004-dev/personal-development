import { describe, expect, it } from "vitest";
import { buildUploadUrl, canUploadPurpose, detectImageKind, MAX_UPLOAD_BYTES } from "../../src/lib/upload";

const bytes = (...values: Array<number | string | number[]>) =>
  Uint8Array.from(values.flatMap((v) => (typeof v === "number" ? [v] : Array.isArray(v) ? v : Array.from(v, (c) => c.charCodeAt(0)))));

describe("detectImageKind", () => {
  it("按文件头识别 PNG / JPEG / GIF / WebP", () => {
    expect(detectImageKind(bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toEqual({ mime: "image/png", ext: "png" });
    expect(detectImageKind(bytes([0xff, 0xd8, 0xff, 0xe0]))).toEqual({ mime: "image/jpeg", ext: "jpg" });
    expect(detectImageKind(bytes("GIF87a"))).toEqual({ mime: "image/gif", ext: "gif" });
    expect(detectImageKind(bytes("GIF89a"))).toEqual({ mime: "image/gif", ext: "gif" });
    expect(detectImageKind(bytes("RIFF", [0, 0, 0, 0], "WEBP"))).toEqual({ mime: "image/webp", ext: "webp" });
  });

  it("拒绝伪装成图片的脚本、HTML、SVG 与空数据", () => {
    expect(detectImageKind(new Uint8Array())).toBeNull();
    expect(detectImageKind(bytes("<script>alert(1)</script>"))).toBeNull();
    expect(detectImageKind(bytes("<svg xmlns=\"http://www.w3.org/2000/svg\">"))).toBeNull();
    expect(detectImageKind(bytes("RIFF", [0, 0, 0, 0], "WAVE"))).toBeNull();
    expect(detectImageKind(bytes("GIF88a"))).toBeNull();
  });
});

describe("canUploadPurpose", () => {
  it("头像面向任意登录用户，封面只允许管理员", () => {
    expect(canUploadPurpose("USER", "avatar")).toBe(true);
    expect(canUploadPurpose("ADMIN", "avatar")).toBe(true);
    expect(canUploadPurpose(null, "avatar")).toBe(false);
    expect(canUploadPurpose("USER", "post-cover")).toBe(false);
    expect(canUploadPurpose("USER", "project-cover")).toBe(false);
    expect(canUploadPurpose("ADMIN", "post-cover")).toBe(true);
    expect(canUploadPurpose("ADMIN", "project-cover")).toBe(true);
    expect(canUploadPurpose("ADMIN", "site-logo")).toBe(false);
  });
});

describe("上传规则", () => {
  it("限制单张图片不超过 5MB", () => {
    expect(MAX_UPLOAD_BYTES).toBe(5 * 1024 * 1024);
  });

  it("生成的站内地址指向 /uploads 并保留扩展名", () => {
    expect(buildUploadUrl("a1b2", "png")).toBe("/uploads/a1b2.png");
    expect(buildUploadUrl("x", "jpg")).toBe("/uploads/x.jpg");
  });
});
