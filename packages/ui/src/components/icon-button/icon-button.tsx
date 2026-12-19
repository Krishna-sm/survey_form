import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";
import { Icon, type IconName, type IconSize } from "../icon/icon";

export type IconButtonVariant = "ghost" | "destructive-ghost" | "tonal";
export type IconButtonSize = "sm" | "md";

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost:
    "bg-transparent text-on-surface-variant hover:bg-surface-high hover:text-on-surface",
  "destructive-ghost":
    "bg-transparent text-on-surface-variant hover:bg-surface-high hover:text-error focus-visible:outline-error",
  tonal:
    "bg-secondary-container text-on-secondary-container hover:shadow-level-1",
};

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: "size-8",
  md: "size-9",
};

const DEFAULT_ICON_SIZE: Record<IconButtonSize, IconSize> = {
  sm: "xs",
  md: "sm",
};

export interface IconButtonProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseButton>,
  "className" | "children"
> {
  icon: IconName;
  iconSize?: IconSize;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  className?: string;
}

/** Accessible circular Material 3 icon-only button built on Base UI Button. */
export function IconButton({
  icon,
  iconSize,
  variant = "ghost",
  size = "md",
  className,
  ...rest
}: IconButtonProps) {
  return (
    <BaseButton
      data-variant={variant}
      data-size={size}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full select-none",
        "transition-colors duration-150 ease-emphasized",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={iconSize ?? DEFAULT_ICON_SIZE[size]} />
    </BaseButton>
  );
}
