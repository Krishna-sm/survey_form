import {
  Button,
  type IconName,
  Tooltip,
  Typography,
  cn,
} from "@survey-form/ui";
import { Activity, useState } from "react";
import appIconUrl from "../assets/app-icon.png";

export type AppSection = "alarms" | "logs" | "history" | "settings";

interface NavItem {
  id: AppSection;
  label: string;
  icon: IconName;
  bottom?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "alarms", label: "Alarms", icon: "alarm" },
  { id: "logs", label: "Daily Logs", icon: "notebook" },
  { id: "history", label: "History", icon: "history" },
  { id: "settings", label: "Settings", icon: "settings", bottom: true },
];

export interface AppSidebarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  hasUpdate?: boolean;
}

/** Material 3 navigation sidebar: hover brand icon to collapse/expand, with icon tooltips when collapsed. */
export function AppSidebar({
  activeSection,
  onSelectSection,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  hasUpdate = false,
}: AppSidebarProps) {
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(false);
  const collapsed = controlledCollapsed ?? uncontrolledCollapsed;

  const toggleCollapsed = () => {
    const next = !collapsed;
    if (controlledCollapsed === undefined) {
      setUncontrolledCollapsed(next);
    }
    onCollapsedChange?.(next);
  };

  return (
    <Tooltip.Provider delay={150}>
      <aside
        aria-label="Primary navigation"
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "flex shrink-0 flex-col bg-surface-low py-6 transition-[width,padding] duration-200 ease-emphasized",
          collapsed ? "w-16 items-center px-2" : "w-48 px-3",
        )}
      >
        <div
          className={cn(
            "mb-6 flex items-center gap-2.5",
            collapsed ? "justify-center px-0" : "px-3",
          )}
        >
          <Tooltip.Root>
            <Tooltip.Trigger
              render={
                <Button.Root
                  type="button"
                  variant="filled"
                  size="sm"
                  onClick={toggleCollapsed}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  aria-expanded={!collapsed}
                  className="group/brand relative size-8 shrink-0 overflow-hidden rounded-xl px-0 py-0 shadow-level-1"
                >
                  <img
                    src={appIconUrl}
                    alt=""
                    aria-hidden="true"
                    className="size-full object-cover transition-all duration-150 ease-emphasized group-hover/brand:scale-75 group-hover/brand:opacity-0 group-focus-visible/brand:scale-75 group-focus-visible/brand:opacity-0"
                  />
                  <Button.Icon
                    name={collapsed ? "panel-left-open" : "panel-left-close"}
                    size="sm"
                    className="absolute scale-75 opacity-0 transition-all duration-150 ease-emphasized group-hover/brand:scale-100 group-hover/brand:opacity-100 group-focus-visible/brand:scale-100 group-focus-visible/brand:opacity-100"
                  />
                </Button.Root>
              }
            />
            <Tooltip.Content side="right">
              {collapsed ? "Expand sidebar" : "Collapse sidebar"}
            </Tooltip.Content>
          </Tooltip.Root>

          <Activity mode={!collapsed ? "visible" : "hidden"}>
            <Typography
              as="span"
              variant="title-md"
              className="truncate font-semibold"
            >
              Daily Survey
            </Typography>
          </Activity>
        </div>

        <nav
          className={cn(
            "flex flex-1 flex-col gap-1.5",
            collapsed ? "items-center" : "w-full",
          )}
          aria-label="App sections"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            const showUpdateDot = hasUpdate && item.id === "settings";
            const navButton = (
              <Button.Root
                key={item.id}
                type="button"
                variant={active ? "tonal" : "text"}
                size="md"
                aria-label={
                  collapsed
                    ? showUpdateDot
                      ? `${item.label} (update available)`
                      : item.label
                    : undefined
                }
                aria-current={active ? "page" : undefined}
                onClick={() => onSelectSection(item.id)}
                className={cn(
                  "relative",
                  collapsed
                    ? "size-10 justify-center px-0 py-0"
                    : "w-full justify-start gap-3 px-3.5",
                  !active && "text-on-surface-variant hover:text-on-surface",
                )}
              >
                <Button.Icon
                  name={item.icon}
                  size="sm"
                  className={
                    active
                      ? "text-on-secondary-container"
                      : "text-on-surface-variant"
                  }
                />
                <Activity mode={!collapsed ? "visible" : "hidden"}>
                  <Button.Label>{item.label}</Button.Label>
                </Activity>
                {showUpdateDot ? (
                  <span
                    aria-hidden="true"
                    data-testid="update-indicator-dot"
                    className={cn(
                      "size-2 shrink-0 rounded-full bg-primary",
                      collapsed ? "absolute top-2 right-2" : "ml-auto",
                    )}
                  />
                ) : null}
              </Button.Root>
            );

            const content = !collapsed ? (
              navButton
            ) : (
              <Tooltip.Root key={item.id}>
                <Tooltip.Trigger render={navButton} />
                <Tooltip.Content side="right">{item.label}</Tooltip.Content>
              </Tooltip.Root>
            );

            if (!item.bottom) return content;

            return (
              <div
                key={item.id}
                className={cn(
                  "mt-auto",
                  collapsed ? "flex justify-center" : "w-full",
                )}
              >
                {content}
              </div>
            );
          })}
        </nav>
      </aside>
    </Tooltip.Provider>
  );
}
