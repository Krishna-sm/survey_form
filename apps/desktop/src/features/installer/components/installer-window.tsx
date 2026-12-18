import {
  Button,
  Checkbox,
  Icon,
  Progress,
  Typography,
  cn,
} from "@survey-form/ui";
import { type UseInstallerOptions, useInstaller } from "../hooks/use-installer";
import type { InstallerStep } from "../types/installer";

export interface InstallerWindowProps extends UseInstallerOptions {
  onComplete?: () => void;
}

const INSTALLER_STEPS: readonly {
  key: InstallerStep;
  title: string;
  subtitle: string;
}[] = [
  {
    key: "terms",
    title: "Terms & Conditions",
    subtitle: "License agreement",
  },
  {
    key: "location",
    title: "Install Location",
    subtitle: "Destination folder",
  },
  {
    key: "installing",
    title: "Install",
    subtitle: "Setup progress",
  },
];

function stepIndex(step: InstallerStep): number {
  if (step === "terms") return 0;
  if (step === "location") return 1;
  return 2;
}

/** Full-screen guided Daily Survey installer with left step sidebar and main workspace pane. */
export function InstallerWindow({
  onComplete,
  ...hookOptions
}: InstallerWindowProps) {
  const {
    step,
    setStep,
    termsAccepted,
    setTermsAccepted,
    installLocation,
    setInstallLocation,
    appVersion,
    termsText,
    validation,
    progress,
    errorMessage,
    browseLocation,
    continueFromTerms,
    startInstall,
  } = useInstaller(hookOptions);

  const currentIdx = stepIndex(step);

  return (
    <div className="flex h-screen min-w-[800px] overflow-hidden bg-surface text-on-surface">
      <aside
        aria-label="Installer navigation"
        className="flex w-60 shrink-0 flex-col bg-surface-low px-4 py-6"
      >
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary shadow-level-1">
            <Icon name="alarm" size="sm" />
          </div>
          <div className="min-w-0">
            <Typography
              as="span"
              variant="title-md"
              className="block truncate font-semibold"
            >
              Daily Survey
            </Typography>
            <Typography as="span" variant="label-sm" tone="muted">
              Version {appVersion}
            </Typography>
          </div>
        </div>

        <ol className="flex flex-col gap-2" aria-label="Installer steps">
          {INSTALLER_STEPS.map((item, idx) => {
            const isDone = idx < currentIdx || step === "complete";
            const isActive = idx === currentIdx && step !== "complete";

            return (
              <li
                key={item.key}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-150 ease-emphasized",
                  isActive &&
                    "bg-secondary-container text-on-secondary-container",
                  !isActive && "text-on-surface-variant",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    isDone && "bg-primary text-on-primary",
                    isActive &&
                      !isDone &&
                      "bg-primary text-on-primary shadow-level-0",
                    !isActive &&
                      !isDone &&
                      "bg-surface-container text-on-surface-variant",
                  )}
                >
                  {isDone ? <Icon name="check" size="xs" /> : idx + 1}
                </span>
                <div className="min-w-0">
                  <Typography
                    as="span"
                    variant="label-lg"
                    className={cn(
                      "block truncate",
                      isActive
                        ? "text-on-secondary-container"
                        : isDone
                          ? "text-on-surface"
                          : "text-on-surface-variant",
                    )}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    as="span"
                    variant="body-sm"
                    tone="muted"
                    className="block truncate"
                  >
                    {item.subtitle}
                  </Typography>
                </div>
              </li>
            );
          })}
        </ol>
      </aside>

      <main className="flex h-full min-w-0 flex-1 flex-col bg-surface p-8 text-on-surface">
        <div className="flex h-full min-h-0 w-full max-w-3xl flex-col">
          {step === "terms" ? (
            <section
              aria-label="Terms section"
              className="flex min-h-0 flex-1 flex-col gap-6"
            >
              <header className="space-y-1">
                <Typography as="h1" variant="title-lg">
                  Terms and Conditions
                </Typography>
                <Typography as="p" variant="body-sm" tone="muted">
                  Review and accept the license terms before installing Daily
                  Survey.
                </Typography>
              </header>

              <section
                aria-label="License agreement text"
                className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-outline-variant bg-surface-container p-5 text-sm leading-relaxed whitespace-pre-wrap text-on-surface"
              >
                {termsText}
              </section>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <Checkbox.Field>
                  <Checkbox.Root
                    checked={termsAccepted}
                    onCheckedChange={setTermsAccepted}
                  >
                    <Checkbox.Indicator />
                  </Checkbox.Root>
                  <Checkbox.Label>
                    I agree to the Terms and Conditions
                  </Checkbox.Label>
                </Checkbox.Field>

                <Button.Root
                  type="button"
                  variant="filled"
                  disabled={!termsAccepted}
                  onClick={continueFromTerms}
                >
                  <Button.Label>Continue</Button.Label>
                </Button.Root>
              </div>
            </section>
          ) : null}

          {step === "location" ? (
            <section
              aria-label="Destination step"
              className="flex min-h-0 flex-1 flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                <header className="space-y-1">
                  <Typography as="h1" variant="title-lg">
                    Install Location
                  </Typography>
                  <Typography as="p" variant="body-sm" tone="muted">
                    Choose where Daily Survey will be installed on this
                    computer.
                  </Typography>
                </header>

                <div className="space-y-2.5">
                  <Typography as="label" variant="label-md" tone="muted">
                    Destination folder
                  </Typography>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={installLocation}
                      onChange={(event) =>
                        setInstallLocation(event.target.value)
                      }
                      aria-label="Install location"
                      className="min-w-0 flex-1 rounded-2xl border border-outline-variant bg-surface-container px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <Button.Root
                      type="button"
                      variant="tonal"
                      onClick={() => void browseLocation()}
                    >
                      <Button.Icon name="folder" size="sm" />
                      <Button.Label>Browse</Button.Label>
                    </Button.Root>
                  </div>

                  {validation.valid ? (
                    <Typography
                      as="p"
                      variant="body-sm"
                      tone="muted"
                      className="flex items-center gap-1.5"
                    >
                      <Icon name="shield-check" size="xs" />
                      <span>
                        Ready to install to {validation.normalizedPath}
                      </span>
                    </Typography>
                  ) : (
                    <Typography as="p" variant="body-sm" className="text-error">
                      {validation.error}
                    </Typography>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button.Root
                  type="button"
                  variant="text"
                  onClick={() => setStep("terms")}
                >
                  <Button.Label>Back</Button.Label>
                </Button.Root>
                <Button.Root
                  type="button"
                  variant="filled"
                  disabled={!validation.valid}
                  onClick={() => void startInstall()}
                >
                  <Button.Label>Install</Button.Label>
                </Button.Root>
              </div>
            </section>
          ) : null}

          {step === "installing" ? (
            <section
              aria-label="Installing Daily Survey"
              className="flex min-h-0 flex-1 flex-col gap-6"
            >
              <header className="space-y-1">
                <Typography as="h1" variant="title-lg">
                  Installing Daily Survey
                </Typography>
                <Typography as="p" variant="body-sm" tone="muted">
                  Please wait while setup finishes configuring your device.
                </Typography>
              </header>

              <div className="rounded-2xl bg-surface-container p-6">
                <Progress.Root value={progress.percent}>
                  <div className="flex items-center justify-between gap-4">
                    <Progress.Label>{progress.statusLabel}</Progress.Label>
                    <Progress.Value />
                  </div>
                  <Progress.Track>
                    <Progress.Indicator />
                  </Progress.Track>
                </Progress.Root>

                {progress.detail ? (
                  <Typography
                    as="p"
                    variant="body-sm"
                    tone="muted"
                    className="mt-3 truncate"
                  >
                    {progress.detail}
                  </Typography>
                ) : null}
              </div>
            </section>
          ) : null}

          {step === "complete" ? (
            <section
              aria-label="Installation Complete"
              className="flex min-h-0 flex-1 flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                <header className="space-y-1">
                  <Typography as="h1" variant="title-lg">
                    Installation Complete
                  </Typography>
                  <Typography as="p" variant="body-sm" tone="muted">
                    Daily Survey has finished installing on your device.
                  </Typography>
                </header>

                <div className="flex items-start gap-3 rounded-2xl bg-surface-container p-5">
                  <Icon
                    name="check-circle"
                    size="lg"
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <div className="space-y-1">
                    <Typography as="h2" variant="title-md">
                      Daily Survey is ready
                    </Typography>
                    <Typography as="p" variant="body-sm" tone="muted">
                      Installed at {installLocation}
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button.Root
                  type="button"
                  variant="filled"
                  onClick={() => onComplete?.()}
                >
                  <Button.Label>Launch Daily Survey</Button.Label>
                </Button.Root>
              </div>
            </section>
          ) : null}

          {step === "error" ? (
            <section
              aria-label="Installation Error"
              className="flex min-h-0 flex-1 flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                <header className="space-y-1">
                  <Typography as="h1" variant="title-lg">
                    Installation Failed
                  </Typography>
                  <Typography as="p" variant="body-sm" tone="muted">
                    Adjust your install location and try again.
                  </Typography>
                </header>

                <div className="rounded-2xl border border-error/40 bg-error-container/40 p-5 text-on-error-container">
                  <Typography as="p" variant="body-md">
                    {errorMessage ?? "Unable to finish installation."}
                  </Typography>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Button.Root
                  type="button"
                  variant="text"
                  onClick={() => setStep("location")}
                >
                  <Button.Label>Change Location</Button.Label>
                </Button.Root>
                <Button.Root
                  type="button"
                  variant="filled"
                  onClick={() => void startInstall()}
                >
                  <Button.Label>Retry</Button.Label>
                </Button.Root>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}
