"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

/*** 从本地电脑选择封面图片并上传，成功后把返回的地址回传给编辑器。 */
export function CoverUploadButton({ purpose, onUploaded }: { purpose: "post-cover" | "project-cover"; onUploaded: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setError("");
    if (!ACCEPTED.includes(file.type)) {
      setError("仅支持 JPG、PNG、WebP 或 GIF 图片。");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("图片不能超过 5MB，请压缩后再试。");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("purpose", purpose);
      fd.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "封面上传失败，请稍后再试。");
      onUploaded(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "封面上传失败，请稍后再试。");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="mt-3">
      <input
        ref={inputRef}
        id={`${purpose}-file`}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        aria-label="从电脑选择封面图片"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="glass-btn inline-flex h-9 items-center gap-2 rounded-[12px] bg-paper-raised/60 px-3.5 text-[0.8rem] font-semibold text-accent hover:text-ink disabled:opacity-70"
      >
        <Upload className="h-4 w-4" /> {busy ? "封面上传中…" : "从电脑选择封面"}
      </button>
      <p className="field-hint">支持 JPG、PNG、WebP、GIF，最大 5MB；上传后预览图会立即更新，保存文章或项目后生效。</p>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
