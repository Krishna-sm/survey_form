import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export type BadgeVariant =
  "surface" | "primary" | "success" | "warning" | "error";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  surface: "bg-surface-high text-on-surface-variant",
  primary: "bg-primary-container text-on-primary-container",
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

/** Compact Material 3 pill badge for status and metadata labels. */
export function Badge({ variant = "surface", className, ...rest }: BadgeProps) {
  return (
    <span
      data-variant={variant}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium leading-none select-none",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    />
  );
}
