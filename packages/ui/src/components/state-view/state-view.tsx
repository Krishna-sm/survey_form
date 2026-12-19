import { Activity, type ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Spinner, type SpinnerSize } from "../spinner/spinner";
import { Typography } from "../typography/typography";

export interface EmptyStateProps {
  ariaLabel?: string;
  illustration?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

/** Standardized Material 3 centered empty-state layout matching LoadingState geometry. */
export function EmptyState({
  ariaLabel,
  illustration,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <section
      aria-label={ariaLabel}
      className={cn(
        "flex flex-1 flex-col items-center justify-center text-center",
        compact ? "gap-4" : "gap-5",
        className,
      )}
    >
      <Activity mode={illustration ? "visible" : "hidden"}>
        <div
          className={cn(
            "relative flex items-center justify-center rounded-full bg-primary-container/50",
            compact ? "size-28" : "size-36",
          )}
        >
          {illustration}
        </div>
      </Activity>

      <div className={cn("max-w-xs", compact ? "space-y-1" : "space-y-1.5")}>
        <Typography as="h2" variant={compact ? "title-md" : "title-lg"}>
          {title}
        </Typography>
        <Activity mode={description ? "visible" : "hidden"}>
          <Typography variant={compact ? "body-sm" : "body-md"} tone="muted">
            {description}
          </Typography>
        </Activity>
      </div>

      {action ?? null}
    </section>
  );
}

export interface LoadingStateProps {
  label?: string;
  spinnerSize?: SpinnerSize;
  ariaLabel?: string;
  className?: string;
}

/** Centered loading indicator sharing EmptyState flex geometry to avoid layout shifts. */
export function LoadingState({
  label = "Loading",
  spinnerSize = "lg",
  ariaLabel,
  className,
}: LoadingStateProps) {
  return (
    <section
      aria-label={ariaLabel ?? label}
      aria-busy="true"
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-3 text-center",
        className,
      )}
    >
      <Spinner size={spinnerSize} label={label} />
    </section>
  );
}
