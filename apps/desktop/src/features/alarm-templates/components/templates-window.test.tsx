import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AlarmTemplateItem } from "../types/alarm-template";
import { TemplatesWindow } from "./templates-window";

const MOCK_TEMPLATES: AlarmTemplateItem[] = [
  {
    id: "tpl-1",
    alarmTime: "10:45",
    snoozeMinutes: 10,
    isEnabled: true,
    weekdays: ["mon", "tue", "wed", "thu", "fri"],
    todos: [{ id: "t1", label: "Pitch" }],
  },
  {
    id: "tpl-2",
    alarmTime: "09:30",
    snoozeMinutes: 10,
    isEnabled: false,
    weekdays: ["mon", "wed"],
    todos: [{ id: "t2", label: "Pen" }],
  },
];

describe("TemplatesWindow", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows empty illustration with primary Add New CTA and hides header when empty", async () => {
    const user = userEvent.setup();
    render(<TemplatesWindow initialTemplates={[]} />);

    expect(
      screen.queryByRole("heading", { name: "Alarms" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("No alarms yet")).toBeInTheDocument();

    const addButtons = screen.getAllByRole("button", { name: "Add New" });
    expect(addButtons).toHaveLength(1);

    await user.click(addButtons[0]);
    expect(screen.getByText("Add Alarm")).toBeInTheDocument();
  });

  it("shows header Add New and alarm rows with toggle switches when populated", () => {
    render(<TemplatesWindow initialTemplates={MOCK_TEMPLATES} />);

    expect(screen.getByRole("heading", { name: "Alarms" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add New" })).toBeInTheDocument();
    expect(screen.getByText("10:45 AM")).toBeInTheDocument();
    expect(screen.getByText("Weekdays")).toBeInTheDocument();
    expect(screen.getByText("09:30 AM")).toBeInTheDocument();
    expect(screen.getByText("Mon, Wed")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("toggles alarm switch and triggers preview callback", async () => {
    const user = userEvent.setup();
    const onPreviewPopup = vi.fn();

    render(
      <TemplatesWindow
        initialTemplates={MOCK_TEMPLATES}
        onPreviewPopup={onPreviewPopup}
      />,
    );

    const toggle = screen.getByRole("switch", {
      name: "Toggle 10:45 AM alarm",
    });
    expect(toggle).toBeChecked();

    await user.click(toggle);
    expect(toggle).not.toBeChecked();

    await user.click(
      screen.getByRole("button", { name: "Test 10:45 AM alarm" }),
    );
    expect(onPreviewPopup).toHaveBeenCalledTimes(1);
  });
});
