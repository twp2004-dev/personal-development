import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function FormAlert({
  type = "error",
  children,
  className,
}: {
  type?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  if (!children) return null;
  const tone = {
    error: "border-[#c0392b]/30 bg-[#c0392b]/8 text-[#9f2d20] dark:text-[#f09a84]",
    success: "border-forest/30 bg-forest/8 text-forest",
    info: "border-line bg-paper-deep/60 text-ink-soft",
  }[type];
  const Icon = type === "success" ? CircleCheck : CircleAlert;
  return (
    <div role={type === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-6", tone, className)}>
      <Icon className="mt-[3px] h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-14 text-center", className)}>
      {icon && <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-paper-deep text-ink-faint">{icon}</div>}
      <h3 className="font-serif text-xl font-semibold text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-6 text-ink-soft">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
