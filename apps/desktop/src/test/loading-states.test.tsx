import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HistoryWindow } from "../features/alarm-history/components/history-window";
import { AlarmPopupRoute } from "../features/alarm-popup/components/alarm-popup-route";
import { SettingsWindow } from "../features/alarm-settings/components/settings-window";
import { TemplatesWindow } from "../features/alarm-templates/components/templates-window";

const mocks = vi.hoisted(() => ({
  fetchAlarmTemplates: vi.fn(),
  fetchHistoryEntries: vi.fn(),
  fetchAppSettings: vi.fn(),
  fetchAlarmPopupPayload: vi.fn(),
}));

vi.mock("@tauri-apps/api/event", () => ({
  listen: vi.fn(() => Promise.resolve(() => {})),
}));

vi.mock("../features/alarm-templates/api/alarm-templates-api", async (orig) => {
  const actual =
    await orig<
      typeof import("../features/alarm-templates/api/alarm-templates-api")
    >();
  return {
    ...actual,
    fetchAlarmTemplates: mocks.fetchAlarmTemplates,
  };
});

vi.mock("../features/alarm-history/api/alarm-history-api", async (orig) => {
  const actual =
    await orig<
      typeof import("../features/alarm-history/api/alarm-history-api")
    >();
  return {
    ...actual,
    fetchHistoryEntries: mocks.fetchHistoryEntries,
  };
});

vi.mock("../features/alarm-settings/api/alarm-settings-api", async (orig) => {
  const actual =
    await orig<
      typeof import("../features/alarm-settings/api/alarm-settings-api")
    >();
  return {
    ...actual,
    fetchAppSettings: mocks.fetchAppSettings,
  };
});

vi.mock("../features/alarm-popup/api/alarm-popup-api", async (orig) => {
  const actual =
    await orig<typeof import("../features/alarm-popup/api/alarm-popup-api")>();
  return {
    ...actual,
    fetchAlarmPopupPayload: mocks.fetchAlarmPopupPayload,
  };
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe("Loading states in Tauri runtime", () => {
  beforeEach(() => {
    (
      window as unknown as { __TAURI_INTERNALS__?: Record<string, unknown> }
    ).__TAURI_INTERNALS__ = {};
    mocks.fetchAlarmTemplates.mockReset();
    mocks.fetchHistoryEntries.mockReset();
    mocks.fetchAppSettings.mockReset();
    mocks.fetchAlarmPopupPayload.mockReset();
  });

  afterEach(() => {
    delete (
      window as unknown as { __TAURI_INTERNALS__?: Record<string, unknown> }
    ).__TAURI_INTERNALS__;
  });

  it("shows spinner instead of flashing empty state on TemplatesWindow", async () => {
    const req = deferred<never[]>();
    mocks.fetchAlarmTemplates.mockReturnValueOnce(req.promise);

    render(<TemplatesWindow />);

    expect(
      screen.getByRole("status", { name: "Loading alarms" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("No alarms yet")).not.toBeInTheDocument();

    req.resolve([]);
    await waitFor(() =>
      expect(screen.getByText("No alarms yet")).toBeInTheDocument(),
    );
  });

  it("shows spinner instead of flashing empty state on HistoryWindow", async () => {
    const req = deferred<never[]>();
    mocks.fetchHistoryEntries.mockReturnValueOnce(req.promise);

    render(<HistoryWindow />);

    expect(
      screen.getByRole("status", { name: "Loading history" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("No history yet")).not.toBeInTheDocument();

    req.resolve([]);
    await waitFor(() =>
      expect(screen.getByText("No history yet")).toBeInTheDocument(),
    );
  });

  it("shows spinner on SettingsWindow while initial settings load", async () => {
    const req = deferred<{
      theme: "light";
      notificationsEnabled: true;
      defaultSnoozeMinutes: null;
      defaultNotes: [];
    }>();
    mocks.fetchAppSettings.mockReturnValueOnce(req.promise);

    render(<SettingsWindow />);

    expect(
      screen.getByRole("status", { name: "Loading settings" }),
    ).toBeInTheDocument();

    req.resolve({
      theme: "light",
      notificationsEnabled: true,
      defaultSnoozeMinutes: null,
      defaultNotes: [],
    });
    await waitFor(() =>
      expect(screen.getByText("Appearance")).toBeInTheDocument(),
    );
  });

  it("shows spinner instead of blank screen on AlarmPopupRoute", async () => {
    const req = deferred<null>();
    mocks.fetchAlarmPopupPayload.mockReturnValueOnce(req.promise);

    render(<AlarmPopupRoute templateId="tpl-1" scheduledFor={null} />);

    expect(
      screen.getByRole("status", { name: "Loading alarm" }),
    ).toBeInTheDocument();

    req.resolve(null);
    await waitFor(() =>
      expect(screen.getByText("Alarm unavailable")).toBeInTheDocument(),
    );
  });
});
