import {
  Badge,
  type BadgeVariant,
  Button,
  Card,
  Progress,
  Spinner,
  Switch,
  Typography,
} from "@survey-form/ui";
import type { AppUpdaterState, UpdaterStatus } from "../hooks/use-app-updater";
import { UpdateInstallerIllustration } from "./update-installer-illustration";

export interface UpdateSettingsCardProps {
  currentVersion: string;
  updater: AppUpdaterState;
}

const STATUS_BADGE: Partial<
  Record<UpdaterStatus, { variant: BadgeVariant; label: string }>
> = {
  ready: { variant: "primary", label: "Ready" },
  available: { variant: "warning", label: "Available" },
  "up-to-date": { variant: "success", label: "Up to date" },
  error: { variant: "error", label: "Error" },
};

function getStatusDescription(updater: AppUpdaterState): string {
  const version = updater.availableVersion
    ? `v${updater.availableVersion}`
    : "a new version";

  switch (updater.status) {
    case "checking":
      return "Checking for updates...";
    case "available":
      return `Update ${version} is available to download.`;
    case "downloading":
      return `Downloading ${version} in the background...`;
    case "ready":
      return `${version} is downloaded and ready to install.`;
    case "installing":
      return `Installing ${version} and restarting...`;
    case "up-to-date":
      return "You are on the latest version.";
    case "error":
      return updater.error ?? "Unable to check for updates right now.";
    default:
      return "Automatically check and download verified updates in the background.";
  }
}

/** Settings card showing current version, installer illustration, and update actions. */
export function UpdateSettingsCard({
  currentVersion,
  updater,
}: UpdateSettingsCardProps) {
  const isBusy =
    updater.status === "checking" ||
    updater.status === "downloading" ||
    updater.status === "installing";
  const badge = STATUS_BADGE[updater.status];

  const renderAction = () => {
    if (updater.status === "ready" || updater.status === "installing") {
      return (
        <Button.Root
          type="button"
          variant="filled"
          size="sm"
          disabled={updater.status === "installing"}
          onClick={() => void updater.installAndRestart()}
        >
          {updater.status === "installing" ? (
            <Spinner size="sm" label="Installing update" />
          ) : null}
          <Button.Label>
            {updater.status === "installing"
              ? "Restarting..."
              : "Restart to update"}
          </Button.Label>
        </Button.Root>
      );
    }

    if (updater.status === "available") {
      return (
        <Button.Root
          type="button"
          variant="filled"
          size="sm"
          onClick={() => void updater.downloadUpdate()}
        >
          <Button.Label>
            {updater.availableVersion
              ? `Download v${updater.availableVersion}`
              : "Download update"}
          </Button.Label>
        </Button.Root>
      );
    }

    return (
      <Button.Root
        type="button"
        variant="tonal"
        size="sm"
        disabled={isBusy}
        onClick={() => void updater.checkForUpdates(true)}
      >
        {updater.status === "checking" ? (
          <Spinner size="sm" label="Checking for updates" />
        ) : null}
        <Button.Label>
          {updater.status === "checking"
            ? "Checking..."
            : updater.status === "downloading"
              ? "Downloading..."
              : "Check for updates"}
        </Button.Label>
      </Button.Root>
    );
  };

  return (
    <Card.Root variant="outlined" className="shrink-0 p-6">
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UpdateInstallerIllustration status={updater.status} />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Typography as="h2" variant="title-md">
                  Updates
                </Typography>
                <Badge variant={badge?.variant ?? "surface"}>
                  {badge?.label ?? currentVersion}
                </Badge>
              </div>
              <Typography
                as="p"
                variant="body-sm"
                tone={updater.status === "error" ? "error" : "muted"}
              >
                {getStatusDescription(updater)}
              </Typography>
            </div>
          </div>

          <div className="shrink-0">{renderAction()}</div>
        </div>

        {updater.status === "downloading" ? (
          <Progress.Root value={updater.progress}>
            <div className="flex items-center justify-between gap-2">
              <Progress.Label>Downloading update</Progress.Label>
              <Progress.Value />
            </div>
            <Progress.Track>
              <Progress.Indicator />
            </Progress.Track>
          </Progress.Root>
        ) : null}

        <div className="flex items-center justify-between gap-4 border-t border-outline-variant/40 pt-4">
          <div className="space-y-0.5">
            <Typography as="p" variant="body-sm" className="font-medium">
              Auto-download in background
            </Typography>
            <Typography as="p" variant="body-sm" tone="muted">
              Fetch verified releases silently and prompt before restarting.
            </Typography>
          </div>

          <Switch.Root
            checked={updater.autoDownload}
            onCheckedChange={(checked) => updater.setAutoDownload(checked)}
            aria-label="Auto-download updates in background"
          >
            <Switch.Thumb />
          </Switch.Root>
        </div>
      </div>
    </Card.Root>
  );
}
