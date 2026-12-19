import type { InputHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

/** Material 3 single-line text input with explicit text selection enabled. */
export function Input({ className, type = "text", ...rest }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "min-w-0 rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-sm text-on-surface select-text",
        "placeholder:text-on-surface-variant/60 transition-colors duration-150 ease-emphasized",
        "focus:border-primary focus:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...rest}
    />
  );
}
