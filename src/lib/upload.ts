// 本地上传图片的规则：类型、大小与文件头校验（无网络依赖，便于单元测试）。
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const UPLOAD_PURPOSES = ["avatar", "post-cover", "project-cover"] as const;
export type UploadPurpose = (typeof UPLOAD_PURPOSES)[number];

type ImageKind = { mime: string; ext: string };

const PNG: ImageKind = { mime: "image/png", ext: "png" };
const JPEG: ImageKind = { mime: "image/jpeg", ext: "jpg" };
const WEBP: ImageKind = { mime: "image/webp", ext: "webp" };
const GIF: ImageKind = { mime: "image/gif", ext: "gif" };

/** 按文件头识别真实图片格式，不信任客户端声明的 MIME 与扩展名。 */
export function detectImageKind(bytes: Uint8Array): ImageKind | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return PNG;
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return JPEG;
  if (bytes.length >= 6) {
    const head = String.fromCharCode(...bytes.subarray(0, 6));
    if (head === "GIF87a" || head === "GIF89a") return GIF;
  }
  if (bytes.length >= 12) {
    const riff = String.fromCharCode(...bytes.subarray(0, 4));
    const webp = String.fromCharCode(...bytes.subarray(8, 12));
    if (riff === "RIFF" && webp === "WEBP") return WEBP;
  }
  return null;
}

/** 根据用途校验上传权限：头像允许所有登录用户，封面只允许管理员。 */
export function canUploadPurpose(role: string | null | undefined, purpose: string): purpose is UploadPurpose {
  if (purpose === "avatar") return Boolean(role);
  if (purpose === "post-cover" || purpose === "project-cover") return role === "ADMIN";
  return false;
}

/** 生成不可预测的站内访问路径（随机文件名 + 按文件头确定的扩展名）。 */
export function buildUploadUrl(fileName: string, ext: string): string {
  return `/uploads/${fileName}.${ext}`;
}
