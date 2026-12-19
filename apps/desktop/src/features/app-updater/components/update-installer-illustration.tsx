import { cn } from "@survey-form/ui";
import type { UpdaterStatus } from "../hooks/use-app-updater";

export interface UpdateInstallerIllustrationProps {
  status?: UpdaterStatus;
  className?: string;
}

const TITLES: Partial<Record<UpdaterStatus, string>> = {
  downloading: "Downloading installer update illustration",
  ready: "Installer ready to update illustration",
  installing: "Installing update illustration",
  "up-to-date": "App up to date illustration",
  error: "Update check error illustration",
};

/** Material 3 SVG installer illustration matching EmptyAlarmsState tokens. */
export function UpdateInstallerIllustration({
  status = "idle",
  className,
}: UpdateInstallerIllustrationProps) {
  const isError = status === "error";
  const isSuccess = status === "up-to-date" || status === "ready";
  const isWorking =
    status === "downloading" ||
    status === "installing" ||
    status === "checking";

  const accentStroke = isError
    ? "var(--md-sys-color-error)"
    : "var(--md-sys-color-primary)";
  const badgeFill = isError
    ? "var(--md-sys-color-error-container)"
    : isSuccess
      ? "var(--md-sys-color-success-container)"
      : "var(--md-sys-color-primary-container)";
  const badgeStroke = isError
    ? "var(--md-sys-color-error)"
    : isSuccess
      ? "var(--md-sys-color-success)"
      : "var(--md-sys-color-primary)";

  return (
    <div
      data-status={status}
      className={cn(
        "relative flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary-container/40",
        isError && "bg-error-container/40",
        className,
      )}
    >
      <svg
        role="img"
        viewBox="0 0 120 120"
        fill="none"
        className={cn("size-14", isWorking && "motion-safe:animate-pulse")}
      >
        <title>{TITLES[status] ?? "App installer illustration"}</title>
        <rect
          x="18"
          y="24"
          width="84"
          height="68"
          rx="12"
          fill="var(--md-sys-color-surface-container-high)"
          stroke={accentStroke}
          strokeWidth="3.5"
        />
        <path
          d="M18 42h84"
          stroke="var(--md-sys-color-outline-variant)"
          strokeWidth="2.5"
        />
        <circle cx="31" cy="33" r="2.8" fill="var(--md-sys-color-outline)" />
        <circle cx="41" cy="33" r="2.8" fill="var(--md-sys-color-outline)" />
        <circle cx="51" cy="33" r="2.8" fill="var(--md-sys-color-outline)" />
        <path
          d="M60 51v19M50 61l10 10 10-10"
          stroke={accentStroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 78h40"
          stroke="var(--md-sys-color-outline)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle
          cx="94"
          cy="82"
          r="14"
          fill={badgeFill}
          stroke={badgeStroke}
          strokeWidth="3"
        />
        {isSuccess ? (
          <path
            d="M88 82.5l4.2 4.2 7.8-8.2"
            stroke={badgeStroke}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : isError ? (
          <>
            <path
              d="M94 75.5v7.5"
              stroke={badgeStroke}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="94" cy="88" r="1.8" fill={badgeStroke} />
          </>
        ) : (
          <path
            d="M94 75.5v13M87.5 82h13"
            stroke={badgeStroke}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}
