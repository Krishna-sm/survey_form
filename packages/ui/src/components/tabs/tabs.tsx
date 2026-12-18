import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface TabsRootProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseTabs.Root>,
  "className"
> {
  className?: string;
}

function TabsRoot({ className, ...rest }: TabsRootProps) {
  return (
    <BaseTabs.Root
      className={cn("inline-flex flex-col", className)}
      {...rest}
    />
  );
}

export interface TabsListProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseTabs.List>,
  "className"
> {
  className?: string;
}

function TabsList({ className, ...rest }: TabsListProps) {
  return (
    <BaseTabs.List
      className={cn(
        "relative inline-flex shrink-0 flex-nowrap items-center gap-1 rounded-full bg-surface-container p-1",
        className,
      )}
      {...rest}
    />
  );
}

export interface TabsTabProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseTabs.Tab>,
  "className"
> {
  className?: string;
  children?: ReactNode;
}

function TabsTab({ className, children, ...rest }: TabsTabProps) {
  return (
    <BaseTabs.Tab
      className={cn(
        "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-on-surface-variant select-none",
        "transition-colors duration-150 ease-emphasized hover:text-on-surface",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "data-[active]:bg-secondary-container data-[active]:text-on-secondary-container data-[active]:shadow-level-0",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className,
      )}
      {...rest}
    >
      {children}
    </BaseTabs.Tab>
  );
}

export interface TabsPanelProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseTabs.Panel>,
  "className"
> {
  className?: string;
}

function TabsPanel({ className, ...rest }: TabsPanelProps) {
  return <BaseTabs.Panel className={cn("pt-3", className)} {...rest} />;
}

/** Material 3 Indigo segmented tabs built on Base UI Tabs. */
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab: TabsTab,
  Panel: TabsPanel,
};
