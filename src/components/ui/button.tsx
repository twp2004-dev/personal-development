import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg" | "icon";

// 玻璃质感：所有变体共享 .glass-btn 的毛玻璃底、白色描边与柔光阴影，只改变语义色。
const VARIANTS: Record<Variant, string> = {
  primary: "glass-btn bg-accent text-accent-ink hover:bg-accent-hover",
  secondary: "glass-btn bg-accent-soft text-accent hover:bg-accent-soft/70",
  outline: "glass-btn bg-paper-raised/60 text-ink hover:text-accent",
  ghost: "glass-btn bg-paper-raised/45 text-ink-soft hover:text-ink",
  danger: "glass-btn bg-[var(--danger)] text-white hover:bg-[var(--danger-hover)]",
  soft: "glass-btn bg-accent-soft text-accent hover:bg-accent-soft/70",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 gap-1.5 px-3.5 text-[0.82rem]",
  md: "h-11 gap-2 px-5 text-[0.9rem]",
  lg: "h-12 gap-2 px-6 text-[0.95rem]",
  icon: "h-10 w-10 p-0",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[14px] font-semibold tracking-[0.01em] disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  pending,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  pending?: boolean;
}) {
  return (
    <button className={buttonClasses({ variant, size, className })} disabled={disabled || pending} {...props}>
      {pending && <LoaderCircle className="h-4 w-4 spin" />}
      {children}
    </button>
  );
}
