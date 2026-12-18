import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cn } from "../../utils/cn";

export type TypographyVariant =
  | "display-lg"
  | "display-md"
  | "display-sm"
  | "headline-lg"
  | "headline-md"
  | "headline-sm"
  | "title-lg"
  | "title-md"
  | "title-sm"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "label-lg"
  | "label-md"
  | "label-sm";

export type TypographyTone =
  "default" | "muted" | "primary" | "error" | "success" | "warning";

const VARIANT_CLASSES: Record<TypographyVariant, string> = {
  "display-lg": "text-[3.5rem] leading-[4rem] tracking-[-0.02em] font-normal",
  "display-md":
    "text-[2.75rem] leading-[3.25rem] tracking-[-0.015em] font-normal",
  "display-sm": "text-[2.25rem] leading-[2.75rem] tracking-normal font-normal",
  "headline-lg": "text-[2rem] leading-[2.5rem] tracking-normal font-normal",
  "headline-md": "text-[1.75rem] leading-[2.25rem] tracking-normal font-normal",
  "headline-sm": "text-[1.5rem] leading-[2rem] tracking-normal font-normal",
  "title-lg": "text-[1.375rem] leading-[1.75rem] tracking-normal font-medium",
  "title-md": "text-base leading-6 tracking-[0.01em] font-medium",
  "title-sm": "text-sm leading-5 tracking-[0.005em] font-medium",
  "body-lg": "text-base leading-6 tracking-[0.015em] font-normal",
  "body-md": "text-sm leading-5 tracking-[0.015em] font-normal",
  "body-sm": "text-xs leading-4 tracking-[0.025em] font-normal",
  "label-lg": "text-sm leading-5 tracking-[0.005em] font-medium",
  "label-md": "text-xs leading-4 tracking-[0.03em] font-medium",
  "label-sm": "text-[11px] leading-4 tracking-[0.03em] font-medium",
};

const DEFAULT_ELEMENT: Record<TypographyVariant, ElementType> = {
  "display-lg": "h1",
  "display-md": "h1",
  "display-sm": "h2",
  "headline-lg": "h2",
  "headline-md": "h2",
  "headline-sm": "h3",
  "title-lg": "h3",
  "title-md": "h4",
  "title-sm": "h5",
  "body-lg": "p",
  "body-md": "p",
  "body-sm": "p",
  "label-lg": "span",
  "label-md": "span",
  "label-sm": "span",
};

const TONE_CLASSES: Record<TypographyTone, string> = {
  default: "text-on-surface",
  muted: "text-on-surface-variant",
  primary: "text-primary",
  error: "text-error",
  success: "text-success",
  warning: "text-warning",
};

export type TypographyProps<T extends ElementType = "p"> = {
  as?: T;
  variant?: TypographyVariant;
  tone?: TypographyTone;
  children?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

/** Material Design 3 typography scale component with semantic tone mapping. */
export function Typography<T extends ElementType = "p">({
  as,
  variant = "body-md",
  tone = "default",
  className,
  children,
  ...rest
}: TypographyProps<T>) {
  const Component = as ?? DEFAULT_ELEMENT[variant];

  return (
    <Component
      data-variant={variant}
      data-tone={tone}
      className={cn(
        "transition-colors duration-200 ease-emphasized",
        VARIANT_CLASSES[variant],
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
