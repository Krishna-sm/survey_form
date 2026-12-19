import { Typography, cn } from "@survey-form/ui";
import type { ReactNode } from "react";

export interface PageLayoutRootProps {
  children: ReactNode;
  className?: string;
}

function PageLayoutRoot({ children, className }: PageLayoutRootProps) {
  return (
    <main
      className={cn(
        "flex h-full min-h-0 w-full max-w-5xl flex-col bg-surface p-8 text-on-surface",
        className,
      )}
    >
      {children}
    </main>
  );
}

function PageLayoutHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "mb-6 flex min-h-10 shrink-0 items-center justify-between gap-4",
        className,
      )}
    >
      {children}
    </header>
  );
}

function PageLayoutTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Typography as="h1" variant="title-lg" className={className}>
      {children}
    </Typography>
  );
}

function PageLayoutContent({
  children,
  className,
  ariaLabel,
  scrollable = true,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  scrollable?: boolean;
}) {
  const classes = cn(
    "flex min-h-0 flex-1 flex-col",
    scrollable && "-mx-2 overflow-y-auto px-2 py-2 scrollbar-none",
    className,
  );

  if (ariaLabel) {
    return (
      <section aria-label={ariaLabel} className={classes}>
        {children}
      </section>
    );
  }

  return <div className={classes}>{children}</div>;
}

/** Shared desktop window page shell with pinned header and hidden-scrollbar content region. */
export const PageLayout = {
  Root: PageLayoutRoot,
  Header: PageLayoutHeader,
  Title: PageLayoutTitle,
  Content: PageLayoutContent,
};
