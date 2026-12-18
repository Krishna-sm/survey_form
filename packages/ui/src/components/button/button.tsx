import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Icon, type IconName, type IconSize } from "../icon/icon";

export type ButtonVariant =
  "filled" | "tonal" | "outlined" | "text" | "elevated" | "destructive-ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  filled: "bg-primary text-on-primary shadow-level-0 hover:shadow-level-1",
  tonal:
    "bg-secondary-container text-on-secondary-container hover:shadow-level-1",
  outlined:
    "border border-outline bg-transparent text-primary hover:border-primary",
  text: "bg-transparent text-primary",
  elevated: "bg-surface-low text-primary shadow-level-1 hover:shadow-level-2",
  "destructive-ghost": "bg-transparent text-error focus-visible:outline-error",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs gap-1.5",
  md: "h-10 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
};

export interface ButtonRootProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseButton>,
  "className"
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children?: ReactNode;
}

function ButtonRoot({
  variant = "filled",
  size = "md",
  className,
  children,
  ...rest
}: ButtonRootProps) {
  return (
    <BaseButton
      data-variant={variant}
      data-size={size}
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-full font-medium select-none cursor-pointer",
        "transition-all duration-150 ease-emphasized active:scale-[0.97]",
        "after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0",
        "hover:after:opacity-[var(--md-sys-state-hover)] focus-visible:after:opacity-[var(--md-sys-state-focus)] active:after:opacity-[var(--md-sys-state-pressed)]",
        "after:transition-opacity after:duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </BaseButton>
  );
}

function ButtonIcon({
  name,
  size = "sm",
  className,
}: {
  name: IconName;
  size?: IconSize;
  className?: string;
}) {
  return <Icon name={name} size={size} className={className} />;
}

function ButtonLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn("leading-none", className)}>{children}</span>;
}

export const Button = Object.assign(ButtonRoot, {
  Root: ButtonRoot,
  Icon: ButtonIcon,
  Label: ButtonLabel,
});
