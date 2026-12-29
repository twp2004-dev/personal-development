"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, RotateCcw, Upload } from "lucide-react";
import { updateAvatarAction } from "@/app/actions/auth";
import { FormAlert } from "@/components/ui/feedback";
import { initials } from "@/lib/utils";

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

export function AvatarUploader({ name, initialImage }: { name: string; initialImage: string | null }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(initialImage);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [refreshing, startTransition] = useTransition();
  const pending = busy || refreshing;

  async function saveImage(url: string) {
    const fd = new FormData();
    fd.append("image", url);
    const result = await updateAvatarAction(fd);
    if (result?.error) throw new Error(result.error);
    setImage(url || null);
    setStatus({ type: "success", text: result?.success ?? (url ? "头像已更新。" : "已恢复默认头像。") });
    startTransition(() => router.refresh());
  }

  async function upload(file: File) {
    setStatus(null);
    if (!ACCEPTED.includes(file.type)) {
      setStatus({ type: "error", text: "仅支持 JPG、PNG、WebP 或 GIF 图片。" });
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus({ type: "error", text: "图片不能超过 5MB，请压缩后再试。" });
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("purpose", "avatar");
      fd.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "头像上传失败，请稍后再试。");
      await saveImage(data.url);
    } catch (error) {
      setStatus({ type: "error", text: error instanceof Error ? error.message : "头像上传失败，请稍后再试。" });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function resetAvatar() {
    setStatus(null);
    setBusy(true);
    try {
      await saveImage("");
    } catch (error) {
      setStatus({ type: "error", text: error instanceof Error ? error.message : "操作失败，请稍后再试。" });
    } finally {
      setBusy(false);
    }
  }

  function pickFile() {
    if (!pending) inputRef.current?.click();
  }

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <input
        ref={inputRef}
        id="avatar-file"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        aria-label="选择本地头像图片"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
      <button
        type="button"
        onClick={pickFile}
        disabled={pending}
        aria-label="点击头像，从电脑选择图片"
        title="点击从电脑选择图片"
        className="glass-btn group relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft p-0 font-serif text-3xl font-bold text-accent disabled:opacity-70"
      >
        {image ? <Image src={image} alt="头像预览" fill sizes="224px" className="object-cover" /> : initials(name)}
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-ink/55 text-[0.7rem] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera className="h-5 w-5" /> 更换头像
        </span>
      </button>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">我的头像</h2>
          <p className="mt-1 text-sm leading-7 text-ink-soft">点击头像或下方按钮，从电脑里选一张图片。支持 JPG、PNG、WebP、GIF，最大 5MB。</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={pickFile} disabled={pending} className="glass-btn inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-70">
            <Upload className="h-4 w-4" /> {busy ? "上传中…" : "选择本地图片"}
          </button>
          {image && (
            <button type="button" onClick={() => void resetAvatar()} disabled={pending} className="glass-btn inline-flex h-10 items-center gap-2 rounded-full bg-paper-raised/60 px-4 text-sm font-semibold text-ink-soft hover:text-accent disabled:opacity-70">
              <RotateCcw className="h-4 w-4" /> 恢复默认头像
            </button>
          )}
        </div>
        {status && <FormAlert type={status.type}>{status.text}</FormAlert>}
      </div>
    </div>
  );
}
