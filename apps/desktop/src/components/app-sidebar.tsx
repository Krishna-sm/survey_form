import { Icon, type IconName, Typography, cn } from "@survey-form/ui";

export type AppSection = "alarms" | "history";

interface NavItem {
  id: AppSection;
  label: string;
  icon: IconName;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "alarms", label: "Alarms", icon: "alarm" },
  { id: "history", label: "History", icon: "history" },
];

export interface AppSidebarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
}

/** Material 3 Indigo navigation sidebar switching between Alarms and History. */
export function AppSidebar({
  activeSection,
  onSelectSection,
}: AppSidebarProps) {
  return (
    <aside
      aria-label="Primary navigation"
      className="flex w-48 shrink-0 flex-col bg-surface-low px-3 py-6"
    >
      <div className="mb-6 flex items-center gap-2.5 px-3">
        <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-on-primary shadow-level-1">
          <Icon name="alarm" size="sm" />
        </div>
        <Typography as="span" variant="title-md" className="font-semibold">
          Daily Survey
        </Typography>
      </div>

      <nav className="flex flex-col gap-1.5" aria-label="App sections">
        {NAV_ITEMS.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelectSection(item.id)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 ease-emphasized",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "bg-secondary-container text-on-secondary-container"
                  : "text-on-surface-variant hover:bg-surface-high hover:text-on-surface",
              )}
            >
              <Icon
                name={item.icon}
                size="sm"
                className={
                  active
                    ? "text-on-secondary-container"
                    : "text-on-surface-variant"
                }
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
