import desktopPackage from "../../package.json";

const envReleaseTag = import.meta.env.VITE_APP_VERSION?.trim();

/** Release tag injected via `VITE_APP_VERSION` at CI build time, falling back to `package.json`. */
export const APP_VERSION = envReleaseTag || `v${desktopPackage.version}`;

/** Numeric version without a leading `v` prefix for Installer display. */
export const APP_SEMVER = APP_VERSION.replace(/^v/i, "");
