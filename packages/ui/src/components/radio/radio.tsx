import { Field } from "@base-ui/react/field";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Typography } from "../typography/typography";

export interface RadioGroupProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseRadioGroup>,
  "className"
> {
  className?: string;
}

function RadioGroup({ className, ...rest }: RadioGroupProps) {
  return (
    <BaseRadioGroup
      className={cn("flex flex-col gap-2.5", className)}
      {...rest}
    />
  );
}

function RadioField({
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

export interface RadioItemProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseRadio.Root>,
  "className"
> {
  className?: string;
}

function RadioItem({ className, children, ...rest }: RadioItemProps) {
  return (
    <BaseRadio.Root
      className={cn(
        "relative inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-outline bg-transparent cursor-pointer",
        "transition-colors duration-150 ease-emphasized",
        "before:pointer-events-none before:absolute before:-inset-2.5 before:rounded-full before:bg-primary before:opacity-0 before:scale-75",
        "group-hover:before:opacity-[var(--md-sys-state-hover)] group-hover:before:scale-100",
        "focus-visible:before:opacity-[var(--md-sys-state-focus)] focus-visible:before:scale-100",
        "before:transition-all before:duration-150 before:ease-emphasized",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
        "data-[checked]:border-primary",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className,
      )}
      {...rest}
    >
      {children}
    </BaseRadio.Root>
  );
}

export interface RadioIndicatorProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseRadio.Indicator>,
  "className"
> {
  className?: string;
}

function RadioIndicator({ className, ...rest }: RadioIndicatorProps) {
  return (
    <BaseRadio.Indicator
      keepMounted
      className={cn(
        "size-2.5 rounded-full bg-primary",
        "scale-0 opacity-0 transition-all duration-200 ease-emphasized",
        "data-[checked]:scale-100 data-[checked]:opacity-100",
        className,
      )}
      {...rest}
    />
  );
}

function RadioLabel({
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

export const Radio = {
  Group: RadioGroup,
  Field: RadioField,
  Item: RadioItem,
  Indicator: RadioIndicator,
  Label: RadioLabel,
};
