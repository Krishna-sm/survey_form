export type InstallerStep =
  "terms" | "location" | "installing" | "complete" | "error";

export interface InstallerBootstrapState {
  setupCompleted: boolean;
  defaultLocation: string;
  installLocation: string;
  termsAcceptedAt: string | null;
  appVersion: string;
  termsText: string;
}

export interface InstallLocationValidation {
  valid: boolean;
  normalizedPath: string;
  error: string | null;
}

export interface InstallProgressState {
  percent: number;
  statusLabel: string;
  detail: string;
}
