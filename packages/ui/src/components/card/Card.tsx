import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Typography } from "../typography/Typography";

export type CardVariant = "elevated" | "filled" | "outlined";

const VARIANT_CLASSES: Record<CardVariant, string> = {
  elevated: "bg-surface-low shadow-level-1 border border-transparent",
  filled: "bg-surface-container shadow-level-0 border border-transparent",
  outlined: "bg-surface border border-outline-variant shadow-level-0",
};

export type CardRootProps<T extends ElementType = "div"> = {
  as?: T;
  variant?: CardVariant;
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

function CardRoot<T extends ElementType = "div">({
  as,
  variant = "elevated",
  interactive = false,
  className,
  children,
  ...rest
}: CardRootProps<T>) {
  const Component = as ?? "div";

  return (
    <Component
      data-variant={variant}
      data-interactive={interactive ? "true" : undefined}
      className={cn(
        "relative overflow-hidden rounded-3xl text-on-surface transition-all duration-200 ease-emphasized",
        VARIANT_CLASSES[variant],
        interactive && [
          "cursor-pointer",
          "after:pointer-events-none after:absolute after:inset-0 after:bg-on-surface after:opacity-0",
          "hover:shadow-level-2 hover:after:opacity-[var(--md-sys-state-hover)]",
          "active:scale-[0.99] active:after:opacity-[var(--md-sys-state-pressed)]",
          "after:transition-opacity after:duration-150",
        ],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}

function CardHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1 px-6 pt-5", className)}>
      {children}
    </div>
  );
}

function CardTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Typography as="h3" variant="title-lg" className={className}>
      {children}
    </Typography>
  );
}

function CardDescription({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Typography as="p" variant="body-md" tone="muted" className={className}>
      {children}
    </Typography>
  );
}

function CardContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("px-6 py-4", className)}>{children}</div>;
}

function CardFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-2 px-6 pb-5 pt-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

export const Card = {
  Root: CardRoot,
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
};
