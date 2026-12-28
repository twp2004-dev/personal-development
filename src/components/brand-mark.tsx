import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] bg-accent font-serif text-[1.28rem] font-bold leading-none text-accent-ink select-none",
        "shadow-[3px_3px_0_0_var(--ink)]",
        className,
      )}
    >
      墨
    </span>
  );
}
