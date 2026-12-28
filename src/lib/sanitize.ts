import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "p", "br", "h1", "h2", "h3", "h4", "strong", "em", "s", "u",
  "blockquote", "ul", "ol", "li", "code", "pre", "a", "img", "hr",
];

/**
 * 所有富文本在写入数据库前都必须经过此函数。
 * 仅保留白名单标签与属性，移除脚本、事件处理器、内联样式与危险协议。
 */
export function sanitizeContentHtml(raw: string): string {
  if (typeof raw !== "string" || raw.length === 0) return "";
  const clean = sanitizeHtml(raw.slice(0, 400_000), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
      code: ["class"],
      ol: ["start"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    nonTextTags: ["script", "style", "textarea", "option", "noscript", "iframe", "object", "embed"],
    transformTags: {
      a: (_tagName, attribs) => {
        const next = { ...attribs };
        delete next.target;
        if (next.href && /^https?:\/\//i.test(next.href)) {
          next.target = "_blank";
          next.rel = "noopener noreferrer nofollow";
        } else {
          next.rel = "nofollow";
        }
        return { tagName: "a", attribs: next };
      },
      img: (_tagName, attribs) => ({
        tagName: "img",
        attribs: { ...attribs, loading: "lazy", decoding: "async" },
      }),
    },
  });
  return clean.trim();
}

/** 纯文本评论：去掉控制字符，限制长度，不做 HTML 解析。 */
export function normalizePlainText(raw: string, max = 1000): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
}
