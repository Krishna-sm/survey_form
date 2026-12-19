import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export type SpinnerSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-9 border-[3px]",
};

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  label?: string;
}

/** Accessible Material 3 circular loading spinner respecting reduced motion. */
export function Spinner({
  size = "md",
  label = "Loading",
  className,
  ...rest
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      data-size={size}
      className={cn(
        "inline-block shrink-0 rounded-full border-outline-variant/40 border-t-primary motion-safe:animate-spin",
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    />
  );
}
