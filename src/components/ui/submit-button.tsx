"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg" | "icon";

export function SubmitButton({
  children,
  pendingText = "处理中…",
  variant = "primary",
  size = "md",
  className,
  title,
}: {
  children: ReactNode;
  pendingText?: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" title={title} disabled={pending} className={buttonClasses({ variant, size, className })}>
      {pending && <LoaderCircle className="h-4 w-4 spin" />}
      {pending ? pendingText : children}
    </button>
  );
}
