import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Field } from "@base-ui/react/field";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Typography } from "../typography/typography";

function CheckboxField({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Field.Root
      className={cn(
        "group inline-flex cursor-pointer items-center gap-3 select-none",
        className,
      )}
    >
      {children}
    </Field.Root>
  );
}

export interface CheckboxRootProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseCheckbox.Root>,
  "className"
> {
  className?: string;
}

function CheckboxRoot({ className, children, ...rest }: CheckboxRootProps) {
  return (
    <BaseCheckbox.Root
      className={cn(
        "relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border-2 border-outline bg-transparent text-on-primary cursor-pointer",
        "transition-all duration-150 ease-emphasized",
        // Material 3 40x40 circular state-layer halo
        "before:pointer-events-none before:absolute before:-inset-[11px] before:rounded-full before:bg-primary before:opacity-0 before:scale-75",
        "group-hover:before:opacity-[var(--md-sys-state-hover)] group-hover:before:scale-100",
        "focus-visible:before:opacity-[var(--md-sys-state-focus)] focus-visible:before:scale-100",
        "before:transition-all before:duration-150 before:ease-emphasized",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
        "data-[checked]:border-primary data-[checked]:bg-primary",
        "data-[indeterminate]:border-primary data-[indeterminate]:bg-primary",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className,
      )}
      {...rest}
    >
      {children}
    </BaseCheckbox.Root>
  );
}

export interface CheckboxIndicatorProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseCheckbox.Indicator>,
  "className"
> {
  className?: string;
}

function CheckboxIndicator({ className, ...rest }: CheckboxIndicatorProps) {
  return (
    <BaseCheckbox.Indicator
      keepMounted
      className={cn(
        "pointer-events-none flex items-center justify-center text-on-primary",
        "scale-50 opacity-0 transition-all duration-150 ease-emphasized",
        "data-[checked]:scale-100 data-[checked]:opacity-100",
        "data-[indeterminate]:scale-100 data-[indeterminate]:opacity-100",
        className,
      )}
      {...rest}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className="size-3.5 stroke-current"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path
          d="M3.2 8.2 6.5 11.4 12.8 4.8"
          className="[[data-checked]_&]:[animation:md-check-draw_180ms_var(--md-sys-motion-easing-emphasized)_forwards] [[data-indeterminate]_&]:hidden"
          strokeDasharray={24}
          strokeDashoffset={0}
        />
        <path d="M3.5 8h9" className="hidden [[data-indeterminate]_&]:block" />
      </svg>
    </BaseCheckbox.Indicator>
  );
}

function CheckboxLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Field.Label className="cursor-pointer">
      <Typography as="span" variant="body-md" className={className}>
        {children}
      </Typography>
    </Field.Label>
  );
}

export const Checkbox = {
  Field: CheckboxField,
  Root: CheckboxRoot,
  Indicator: CheckboxIndicator,
  Label: CheckboxLabel,
};
