import { Select as BaseSelect } from "@base-ui/react/select";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Icon } from "../icon/icon";

export type SelectRootProps<
  Value = string,
  Multiple extends boolean | undefined = false,
> = ComponentPropsWithoutRef<typeof BaseSelect.Root<Value, Multiple>>;

export interface SelectTriggerProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseSelect.Trigger>,
  "className"
> {
  placeholder?: string;
  className?: string;
}

function SelectTrigger({
  placeholder,
  className,
  children,
  ...rest
}: SelectTriggerProps) {
  return (
    <BaseSelect.Trigger
      className={cn(
        "inline-flex h-10 min-w-36 shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-outline-variant bg-surface-container px-3.5 text-sm font-medium text-on-surface whitespace-nowrap select-none",
        "transition-colors duration-150 ease-emphasized hover:border-outline",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "data-[popup-open]:border-primary",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className,
      )}
      {...rest}
    >
      {children ?? (
        <>
          <BaseSelect.Value placeholder={placeholder} className="truncate" />
          <BaseSelect.Icon className="flex shrink-0 text-on-surface-variant">
            <Icon name="chevron-down" size="xs" />
          </BaseSelect.Icon>
        </>
      )}
    </BaseSelect.Trigger>
  );
}

export interface SelectContentProps {
  children: ReactNode;
  className?: string;
  sideOffset?: number;
}

function SelectContent({
  children,
  className,
  sideOffset = 6,
}: SelectContentProps) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        sideOffset={sideOffset}
        alignItemWithTrigger={false}
        className="z-50"
      >
        <BaseSelect.Popup
          className={cn(
            "min-w-[var(--anchor-width)] origin-[var(--transform-origin)] rounded-2xl border border-outline-variant bg-surface p-1.5 text-on-surface shadow-level-3 outline-none",
            "transition-all duration-150 ease-emphasized",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className,
          )}
        >
          <BaseSelect.List className="flex flex-col gap-0.5 outline-none">
            {children}
          </BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export interface SelectItemProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseSelect.Item>,
  "className"
> {
  className?: string;
  children: ReactNode;
}

function SelectItem({ className, children, ...rest }: SelectItemProps) {
  return (
    <BaseSelect.Item
      className={cn(
        "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-on-surface whitespace-nowrap outline-none select-none",
        "transition-colors duration-100",
        "data-[highlighted]:bg-surface-high",
        "data-[selected]:bg-secondary-container data-[selected]:font-medium data-[selected]:text-on-secondary-container",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className,
      )}
      {...rest}
    >
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="flex shrink-0 text-primary">
        <Icon name="check" size="xs" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

/** Material 3 Indigo dropdown select built on Base UI Select. */
export const Select = {
  Root: BaseSelect.Root,
  Trigger: SelectTrigger,
  Value: BaseSelect.Value,
  Icon: BaseSelect.Icon,
  Content: SelectContent,
  Item: SelectItem,
};
