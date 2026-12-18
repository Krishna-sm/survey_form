import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";

export interface SwitchRootProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseSwitch.Root>,
  "className"
> {
  className?: string;
}

function SwitchRoot({ className, children, ...rest }: SwitchRootProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        "group relative inline-flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full border-2 border-outline bg-surface-high p-1",
        "transition-colors duration-200 ease-emphasized",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "data-[checked]:border-primary data-[checked]:bg-primary",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className,
      )}
      {...rest}
    >
      {children}
    </BaseSwitch.Root>
  );
}

export interface SwitchThumbProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseSwitch.Thumb>,
  "className"
> {
  className?: string;
}

function SwitchThumb({ className, ...rest }: SwitchThumbProps) {
  return (
    <BaseSwitch.Thumb
      className={cn(
        "pointer-events-none block size-4 translate-x-0.5 rounded-full bg-outline shadow-level-1",
        "transition-all duration-200 ease-emphasized",
        "group-hover:scale-110",
        "data-[checked]:size-6 data-[checked]:translate-x-[18px] data-[checked]:bg-on-primary",
        className,
      )}
      {...rest}
    />
  );
}

export const Switch = {
  Root: SwitchRoot,
  Thumb: SwitchThumb,
};
