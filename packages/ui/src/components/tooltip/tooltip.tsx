import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { Activity, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "../../utils/cn";

function TooltipProvider({
  delay = 200,
  ...rest
}: ComponentPropsWithoutRef<typeof BaseTooltip.Provider>) {
  return <BaseTooltip.Provider delay={delay} {...rest} />;
}

export interface TooltipContentProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseTooltip.Popup>,
  "className"
> {
  side?: ComponentPropsWithoutRef<typeof BaseTooltip.Positioner>["side"];
  sideOffset?: number;
  withArrow?: boolean;
  className?: string;
  children?: ReactNode;
}

function TooltipContent({
  side = "top",
  sideOffset = 8,
  withArrow = true,
  className,
  children,
  ...rest
}: TooltipContentProps) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        sideOffset={sideOffset}
        className="z-50"
      >
        <BaseTooltip.Popup
          role="tooltip"
          className={cn(
            "rounded-lg bg-inverse-surface px-3 py-1.5 text-xs font-medium text-inverse-on-surface shadow-level-2",
            "origin-[var(--transform-origin)] transition-all duration-150 ease-emphasized",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className,
          )}
          {...rest}
        >
          {children}
          <Activity mode={withArrow ? "visible" : "hidden"}>
            <BaseTooltip.Arrow className="fill-inverse-surface data-[side=bottom]:-top-1 data-[side=top]:-bottom-1 data-[side=left]:-right-1 data-[side=right]:-left-1">
              <svg width="10" height="5" viewBox="0 0 10 5" aria-hidden="true">
                <path d="M0 0L5 5L10 0H0Z" />
              </svg>
            </BaseTooltip.Arrow>
          </Activity>
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export const Tooltip = {
  Provider: TooltipProvider,
  Root: BaseTooltip.Root,
  Trigger: BaseTooltip.Trigger,
  Content: TooltipContent,
};
