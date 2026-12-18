import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface ProgressRootProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseProgress.Root>,
  "className"
> {
  className?: string;
  children?: ReactNode;
}

function ProgressRoot({ className, children, ...rest }: ProgressRootProps) {
  return (
    <BaseProgress.Root
      className={cn("flex w-full flex-col gap-2", className)}
      {...rest}
    >
      {children}
    </BaseProgress.Root>
  );
}

export interface ProgressLabelProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseProgress.Label>,
  "className"
> {
  className?: string;
}

function ProgressLabel({ className, ...rest }: ProgressLabelProps) {
  return (
    <BaseProgress.Label
      className={cn("text-sm font-medium text-on-surface", className)}
      {...rest}
    />
  );
}

export interface ProgressValueProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseProgress.Value>,
  "className"
> {
  className?: string;
}

function ProgressValue({ className, ...rest }: ProgressValueProps) {
  return (
    <BaseProgress.Value
      className={cn(
        "text-xs font-medium text-on-surface-variant tabular-nums",
        className,
      )}
      {...rest}
    />
  );
}

export interface ProgressTrackProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseProgress.Track>,
  "className"
> {
  className?: string;
  children?: ReactNode;
}

function ProgressTrack({ className, children, ...rest }: ProgressTrackProps) {
  return (
    <BaseProgress.Track
      className={cn(
        "relative h-2.5 w-full overflow-hidden rounded-full bg-surface-high",
        className,
      )}
      {...rest}
    >
      {children}
    </BaseProgress.Track>
  );
}

export interface ProgressIndicatorProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseProgress.Indicator>,
  "className"
> {
  className?: string;
}

function ProgressIndicator({ className, ...rest }: ProgressIndicatorProps) {
  return (
    <BaseProgress.Indicator
      className={cn(
        "h-full rounded-full bg-primary transition-[width] duration-300 ease-emphasized",
        className,
      )}
      {...rest}
    />
  );
}

/** Material 3 Indigo progress indicator built on Base UI Progress. */
export const Progress = {
  Root: ProgressRoot,
  Label: ProgressLabel,
  Value: ProgressValue,
  Track: ProgressTrack,
  Indicator: ProgressIndicator,
};
