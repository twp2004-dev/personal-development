import { cn } from "@/lib/utils";

/**
 * 杨桃coding 品牌标识：深松绿徽章里的一枚金色杨桃切面，
 * 切面中央的 `</>` 代码符号把“杨桃”和 coding 连在一起。
 * 纯内联 SVG、不使用渐变 id，可在同一页面多次渲染。
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="杨桃coding"
      className={cn("inline-block h-10 w-10 shrink-0 select-none", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 叠层阴影，延续旧标识的版画质感 */}
      <rect x="5" y="5.5" width="58" height="58" rx="15" fill="#0d241d" opacity="0.55" />
      {/* 深松绿底 */}
      <rect x="1.5" y="1.5" width="58" height="58" rx="15" fill="#184a3d" />
      <rect x="4" y="4" width="53" height="53" rx="12.5" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" />
      {/* 杨桃切面：五角星 + 圆润边角 */}
      <g transform="rotate(7 32 32.5)">
        <polygon points="    32 8.5 38.936 22.954 54.825 25.084 43.223 36.146 46.107 51.916 32 44.3 17.893 51.916 20.777 36.146 9.175 25.084 25.064 22.954" transform="translate(0 1.2)" fill="#0b261f" opacity="0.45" />
        <polygon points="    32 8.5 38.936 22.954 54.825 25.084 43.223 36.146 46.107 51.916 32 44.3 17.893 51.916 20.777 36.146 9.175 25.084 25.064 22.954" fill="#f3bf4d" stroke="#fbe29a" strokeWidth="1.4" strokeLinejoin="round" />
        {/* 果肉上的细小星芒 */}
        <circle cx="32" cy="16.8" r="1.05" fill="#fff3c4" opacity="0.8" />
        <circle cx="48.2" cy="30.8" r="0.9" fill="#fff3c4" opacity="0.55" />
        <circle cx="28.6" cy="49" r="0.9" fill="#8a4a12" opacity="0.3" />
        <circle cx="15.8" cy="30.8" r="0.9" fill="#8a4a12" opacity="0.3" />
      </g>
      {/* coding 符号：松绿尖括号 + 朱红斜杠 */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M25.6 26.2 20.6 32l5 5.8" stroke="#113a30" strokeWidth="3.1" />
        <path d="M38.4 26.2 43.4 32l-5 5.8" stroke="#113a30" strokeWidth="3.1" />
        <path d="M35.3 25.6 28.7 38.4" stroke="#b8402a" strokeWidth="3.2" />
      </g>
    </svg>
  );
}

/**
 * 品牌字标：中文名用宋体，结尾的英文（coding）用等宽字体并着以强调色。
 * 管理员在后台改站名后仍可优雅降级为整段宋体。
 */
export function BrandName({
  name,
  className,
  accentClassName = "text-accent",
}: {
  name: string;
  className?: string;
  accentClassName?: string;
}) {
  const match = name.match(/^(.*?)([A-Za-z][A-Za-z0-9]*)$/);
  const prefix = match ? match[1] : name;
  const suffix = match ? match[2] : "";
  return (
    <span className={cn("font-serif font-bold leading-none tracking-tight", className)}>
      {prefix}
      {suffix && (
        <span className={cn("ml-[0.06em] font-mono text-[0.86em] font-extrabold tracking-[-0.045em]", accentClassName)}>{suffix}</span>
      )}
    </span>
  );
}
