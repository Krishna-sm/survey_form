import { useCallback, useEffect, useState } from "react";
import { APP_SEMVER } from "../../../utils/app-metadata";
import {
  DEFAULT_TERMS_TEXT,
  DEFAULT_WEB_INSTALL_PATH,
  executeInstallation,
  fetchInstallerState,
  pickInstallLocation,
  subscribeInstallProgress,
  validateInstallLocation,
} from "../api/installer-api";
import type {
  InstallLocationValidation,
  InstallProgressState,
  InstallerStep,
} from "../types/installer";

export interface UseInstallerOptions {
  initialStep?: InstallerStep;
  initialTermsAccepted?: boolean;
  initialLocation?: string;
  initialProgress?: InstallProgressState;
  initialError?: string | null;
  controlledFixtures?: boolean;
}

const DEFAULT_PROGRESS: InstallProgressState = {
  percent: 0,
  statusLabel: "Preparing setup...",
  detail: "",
};

/** Drives Terms acceptance, Install location validation, and live Install progress. */
export function useInstaller(options: UseInstallerOptions = {}) {
  const isControlledFixtures = Boolean(options.controlledFixtures);

  const [step, setStep] = useState<InstallerStep>(
    options.initialStep ?? "terms",
  );
  const [termsAccepted, setTermsAccepted] = useState(
    options.initialTermsAccepted ?? false,
  );
  const [installLocation, setInstallLocation] = useState(
    options.initialLocation ?? DEFAULT_WEB_INSTALL_PATH,
  );
  const [appVersion, setAppVersion] = useState(APP_SEMVER);
  const [termsText, setTermsText] = useState(DEFAULT_TERMS_TEXT);
  const [validation, setValidation] = useState<InstallLocationValidation>({
    valid: true,
    normalizedPath: options.initialLocation ?? DEFAULT_WEB_INSTALL_PATH,
    error: null,
  });
  const [progress, setProgress] = useState<InstallProgressState>(
    options.initialProgress ?? DEFAULT_PROGRESS,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(
    options.initialError ?? null,
  );

  useEffect(() => {
    if (isControlledFixtures) return;
    let active = true;
    void fetchInstallerState().then((bootstrap) => {
      if (!active) return;
      setInstallLocation(bootstrap.installLocation);
      setAppVersion(bootstrap.appVersion);
      setTermsText(bootstrap.termsText);
      setValidation({
        valid: true,
        normalizedPath: bootstrap.installLocation,
        error: null,
      });
    });
    return () => {
      active = false;
    };
  }, [isControlledFixtures]);

  useEffect(() => {
    if (isControlledFixtures) return;
    let active = true;
    void validateInstallLocation(installLocation).then((result) => {
      if (active) setValidation(result);
    });
    return () => {
      active = false;
    };
  }, [installLocation, isControlledFixtures]);

  const browseLocation = useCallback(async () => {
    const picked = await pickInstallLocation();
    if (picked) {
      setInstallLocation(picked);
    }
  }, []);

  const continueFromTerms = useCallback(() => {
    if (!termsAccepted) return;
    setStep("location");
  }, [termsAccepted]);

  const startInstall = useCallback(async () => {
    if (!termsAccepted || !validation.valid) return;
    setErrorMessage(null);
    setStep("installing");
    setProgress({
      percent: 10,
      statusLabel: "Preparing setup...",
      detail: validation.normalizedPath,
    });

    const unlisten = await subscribeInstallProgress((next) => {
      setProgress(next);
    });

    try {
      const result = await executeInstallation(
        validation.normalizedPath,
        termsAccepted,
        (simProgress) => setProgress(simProgress),
      );
      setInstallLocation(result.installLocation);
      setProgress({
        percent: 100,
        statusLabel: "Installation complete",
        detail: result.installLocation,
      });
      setStep("complete");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Installation failed.",
      );
      setStep("error");
    } finally {
      unlisten();
    }
  }, [termsAccepted, validation]);

  return {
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
  };
}
