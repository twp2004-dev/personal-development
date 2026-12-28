"use client";

import type { MouseEvent, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg" | "icon";

export function ConfirmSubmitButton({
  children,
  confirmMessage,
  pendingText = "处理中…",
  variant = "outline",
  size = "sm",
  className,
  title,
}: {
  children: ReactNode;
  confirmMessage: string;
  pendingText?: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!window.confirm(confirmMessage)) event.preventDefault();
  };
  return (
    <button type="submit" title={title} disabled={pending} onClick={handleClick} className={buttonClasses({ variant, size, className })}>
      {pending && <LoaderCircle className="h-4 w-4 spin" />}
      {pending ? pendingText : children}
    </button>
  );
}
