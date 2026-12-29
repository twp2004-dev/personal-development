"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type EditorPayload = { html: string; json: string; text: string };

type Props = {
  /** 初始 HTML；仅在编辑器首次创建时读取，后续修改不会回写编辑器。 */
  initialHtml?: string;
  initialJson?: string;
  onChange: (payload: EditorPayload) => void;
};

function parseInitialContent(initialJson?: string, initialHtml?: string) {
  if (initialJson && initialJson.trim()) {
    try {
      const parsed = JSON.parse(initialJson) as { type?: string };
      if (parsed && typeof parsed === "object" && parsed.type === "doc") return parsed;
    } catch {
      // 回退到 HTML。
    }
  }
  return initialHtml && initialHtml.trim() ? initialHtml : "";
}

export function RichTextEditor({ initialHtml = "", initialJson = "", onChange }: Props) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageOpen, setImageOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "从这里开始写作……支持标题、列表、引用、代码块与图片。" }),
    ],
    content: parseInitialContent(initialJson, initialHtml),
    editorProps: {
      attributes: {
        class: "tiptap prose-editorial focus:outline-none",
        "aria-label": "正文编辑器",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange({ html: instance.getHTML(), json: JSON.stringify(instance.getJSON()), text: instance.getText() });
    },
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: instance }) => ({
      bold: instance?.isActive("bold") ?? false,
      italic: instance?.isActive("italic") ?? false,
      strike: instance?.isActive("strike") ?? false,
      h2: instance?.isActive("heading", { level: 2 }) ?? false,
      h3: instance?.isActive("heading", { level: 3 }) ?? false,
      bulletList: instance?.isActive("bulletList") ?? false,
      orderedList: instance?.isActive("orderedList") ?? false,
      blockquote: instance?.isActive("blockquote") ?? false,
      codeBlock: instance?.isActive("codeBlock") ?? false,
      link: instance?.isActive("link") ?? false,
      canUndo: instance?.can().undo() ?? false,
      canRedo: instance?.can().redo() ?? false,
    }),
  });

  useEffect(() => {
    return () => {
      // 编辑器销毁由 useEditor 自动处理。
    };
  }, []);

  if (!editor) {
    return (
      <div className="rounded-b-xl border border-line bg-paper-raised px-5 py-10 text-sm text-ink-faint">
        正在加载编辑器…
      </div>
    );
  }

  const openLinkForm = () => {
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    setLinkUrl("https://");
    setLinkOpen(true);
  };

  const applyLink = () => {
    const url = linkUrl.trim();
    if (!/^https?:\/\//i.test(url)) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    setLinkOpen(false);
    setLinkUrl("");
  };

  const applyImage = () => {
    const src = imageUrl.trim();
    if (!src) return;
    editor.chain().focus().setImage({ src, alt: imageAlt.trim() || undefined }).run();
    setImageOpen(false);
    setImageUrl("");
    setImageAlt("");
  };

  const toolbarItems: { label: string; icon: React.ReactNode; active?: boolean; disabled?: boolean; onClick: () => void }[] = [
    { label: "撤销", icon: <Undo2 className="h-4 w-4" />, disabled: !state?.canUndo, onClick: () => editor.chain().focus().undo().run() },
    { label: "重做", icon: <Redo2 className="h-4 w-4" />, disabled: !state?.canRedo, onClick: () => editor.chain().focus().redo().run() },
    { label: "加粗", icon: <Bold className="h-4 w-4" />, active: state?.bold, onClick: () => editor.chain().focus().toggleBold().run() },
    { label: "斜体", icon: <Italic className="h-4 w-4" />, active: state?.italic, onClick: () => editor.chain().focus().toggleItalic().run() },
    { label: "删除线", icon: <Strikethrough className="h-4 w-4" />, active: state?.strike, onClick: () => editor.chain().focus().toggleStrike().run() },
    { label: "二级标题", icon: <Heading2 className="h-4 w-4" />, active: state?.h2, onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "三级标题", icon: <Heading3 className="h-4 w-4" />, active: state?.h3, onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "无序列表", icon: <List className="h-4 w-4" />, active: state?.bulletList, onClick: () => editor.chain().focus().toggleBulletList().run() },
    { label: "有序列表", icon: <ListOrdered className="h-4 w-4" />, active: state?.orderedList, onClick: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "引用", icon: <Quote className="h-4 w-4" />, active: state?.blockquote, onClick: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "代码块", icon: <Code className="h-4 w-4" />, active: state?.codeBlock, onClick: () => editor.chain().focus().toggleCodeBlock().run() },
    { label: "分隔线", icon: <Minus className="h-4 w-4" />, onClick: () => editor.chain().focus().setHorizontalRule().run() },
    { label: "链接", icon: <Link2 className="h-4 w-4" />, active: state?.link, onClick: openLinkForm },
    {
      label: "图片",
      icon: <ImagePlus className="h-4 w-4" />,
      onClick: () => {
        setImageUrl("");
        setImageAlt("");
        setImageOpen(true);
      },
    },
  ];

  return (
    <div className="rounded-xl border border-line bg-paper-raised">
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-3 py-2" role="toolbar" aria-label="富文本工具栏">
        {toolbarItems.map((item) => (
          <button
            key={item.label}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-pressed={item.active ?? undefined}
            disabled={item.disabled}
            onClick={item.onClick}
            className={cn(
              "glass-btn inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-ink-soft transition-colors hover:bg-accent-soft/60 hover:text-accent disabled:opacity-35",
              item.active && "bg-accent-soft text-accent",
            )}
          >
            {item.icon}
          </button>
        ))}
      </div>

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper-deep/50 px-3 py-2.5">
          <input
            type="url"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://example.com"
            aria-label="链接地址"
            className="h-9 min-w-0 flex-1 rounded-md border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-accent"
          />
          <button type="button" onClick={applyLink} className="glass-btn h-9 rounded-full bg-accent px-4 text-xs font-semibold text-accent-ink hover:bg-accent-hover">插入链接</button>
          <button type="button" onClick={() => setLinkOpen(false)} className="glass-btn h-9 rounded-full bg-paper-raised/50 px-3 text-xs text-ink-soft hover:text-ink">取消</button>
        </div>
      )}

      {imageOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper-deep/50 px-3 py-2.5">
          <input
            type="url"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            placeholder="图片地址 https://… 或 /covers/paper.svg"
            aria-label="图片地址"
            className="h-9 min-w-[12rem] flex-1 rounded-md border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-accent"
          />
          <input
            type="text"
            value={imageAlt}
            onChange={(event) => setImageAlt(event.target.value)}
            placeholder="图片说明（可选）"
            aria-label="图片说明"
            className="h-9 w-40 rounded-md border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-accent"
          />
          <button type="button" onClick={applyImage} className="glass-btn h-9 rounded-full bg-accent px-4 text-xs font-semibold text-accent-ink hover:bg-accent-hover">插入图片</button>
          <button type="button" onClick={() => setImageOpen(false)} className="glass-btn h-9 rounded-full bg-paper-raised/50 px-3 text-xs text-ink-soft hover:text-ink">取消</button>
        </div>
      )}

      <div className="max-h-[65vh] min-h-[360px] overflow-y-auto px-5 py-4 sm:px-6">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}