import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink hover:bg-accent-hover shadow-sm",
  secondary: "bg-ink text-paper hover:opacity-90",
  outline: "border border-line-strong bg-transparent text-ink hover:border-ink hover:bg-ink/5",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  danger: "bg-[#9f2d20] text-white hover:bg-[#84241a]",
  soft: "bg-accent-soft text-accent hover:bg-accent-soft/70",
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
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-semibold tracking-[0.01em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50",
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
