import type { TextareaHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Material 3 multi-line text input with hidden native scrollbars and text selection enabled. */
export function Textarea({ className, ...rest }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "w-full resize-none rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-sm leading-5 text-on-surface select-text scrollbar-none",
        "placeholder:text-on-surface-variant/60 transition-colors duration-150 ease-emphasized",
        "focus:border-primary focus:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...rest}
    />
  );
}
