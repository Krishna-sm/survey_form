import { Badge, Button, Icon, IconButton, Typography } from "@survey-form/ui";
import type { AppUpdaterState } from "../hooks/use-app-updater";

export interface UpdateBannerProps {
  updater: AppUpdaterState;
}

/** Non-intrusive top banner shown when a verified update is downloaded and ready to apply. */
export function UpdateBanner({ updater }: UpdateBannerProps) {
  if (
    updater.bannerDismissed ||
    (updater.status !== "ready" && updater.status !== "installing")
  ) {
    return null;
  }

  const versionLabel = updater.availableVersion
    ? `v${updater.availableVersion}`
    : "New version";

  return (
    <output
      aria-live="polite"
      className="flex shrink-0 items-center justify-between gap-3 border-b border-outline-variant/60 bg-primary-container/50 px-6 py-2.5 text-on-surface"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon name="sparkles" size="sm" className="text-primary" />
        <Badge variant="primary">{versionLabel}</Badge>
        <Typography as="span" variant="body-sm" className="truncate">
          {updater.status === "installing"
            ? "Installing update and restarting..."
            : "Update downloaded and ready to install."}
        </Typography>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button.Root
          type="button"
          variant="filled"
          size="sm"
          disabled={updater.status === "installing"}
          onClick={() => void updater.installAndRestart()}
        >
          <Button.Label>
            {updater.status === "installing"
              ? "Restarting..."
              : "Restart to update"}
          </Button.Label>
        </Button.Root>

        {updater.status !== "installing" ? (
          <IconButton
            type="button"
            variant="ghost"
            size="sm"
            icon="x"
            aria-label="Dismiss update banner"
            onClick={updater.dismissBanner}
          />
        ) : null}
      </div>
    </output>
  );
}
