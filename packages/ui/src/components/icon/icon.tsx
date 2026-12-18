import {
  AlarmClock,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Clock,
  Folder,
  History,
  Info,
  Laptop,
  type LucideIcon,
  Minus,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Plus,
  Presentation,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import type { SVGAttributes } from "react";
import { cn } from "../../utils/cn";

/** Single central Lucide icon registry for consistent tree-shaken UI icons. */
export const ICON_REGISTRY = {
  alarm: AlarmClock,
  bell: Bell,
  calendar: Calendar,
  check: Check,
  "check-circle": CheckCircle2,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevrons-right": ChevronsRight,
  clock: Clock,
  folder: Folder,
  history: History,
  info: Info,
  laptop: Laptop,
  minus: Minus,
  moon: Moon,
  notebook: NotebookPen,
  "panel-left-close": PanelLeftClose,
  "panel-left-open": PanelLeftOpen,
  pen: PenLine,
  plus: Plus,
  presentation: Presentation,
  settings: Settings,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  sun: Sun,
  trash: Trash2,
  x: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICON_REGISTRY;

export const ICON_NAMES = Object.keys(ICON_REGISTRY) as IconName[];

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_PX: Record<IconSize, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "name"> {
  name: IconName;
  size?: IconSize;
  strokeWidth?: number;
  label?: string;
}

/** Renders a Lucide icon resolved strictly from the central ICON_REGISTRY. */
export function Icon({
  name,
  size = "md",
  strokeWidth = 1.9,
  label,
  className,
  ...rest
}: IconProps) {
  const LucideComponent = ICON_REGISTRY[name];
  const px = SIZE_PX[size];

  return (
    <LucideComponent
      data-icon={name}
      width={px}
      height={px}
      strokeWidth={strokeWidth}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      className={cn(
        "shrink-0 transition-transform duration-150 ease-emphasized",
        className,
      )}
      {...rest}
    />
  );
}
