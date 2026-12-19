import {
  DATE_PATTERNS,
  formatDateInput,
  getCurrentTime,
} from "@survey-form/lib/date";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AlarmEditorDialog } from "./alarm-editor-dialog";

describe("AlarmEditorDialog", () => {
  it("defaults alarm time to current time, defaults snooze to None, allows saving, and saves selected options", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const expectedTime = formatDateInput(
      getCurrentTime(),
      DATE_PATTERNS.TIME_12H,
    );

    render(
      <AlarmEditorDialog
        open
        initialTemplate={null}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    expect(screen.getByText("Add Alarm")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Alarm Time" }),
    ).toHaveTextContent(expectedTime);
    expect(screen.getByRole("radio", { name: "None" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Alarm Time" }));
    await user.click(screen.getByRole("button", { name: "Hour 11" }));
    await user.click(screen.getByRole("button", { name: "Minute 00" }));
    await user.click(screen.getByRole("button", { name: "AM" }));
    await user.click(screen.getByRole("button", { name: "OK" }));

    await user.click(screen.getByRole("radio", { name: "10 min" }));

    const checklistInput = screen.getByLabelText("Checklist item");
    await user.type(checklistInput, "Notepad");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Notepad")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        alarmTime: "11:00",
        snoozeMinutes: 10,
        todos: [expect.objectContaining({ label: "Notepad" })],
      }),
    );
  });

  it("starts with no default checklist items and allows saving without snooze or checklist", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <AlarmEditorDialog
        open
        initialTemplate={null}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByRole("radio", { name: "None" })).toBeChecked();

    const saveButton = screen.getByRole("button", { name: "Save" });
    expect(saveButton).toBeEnabled();

    await user.click(saveButton);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        snoozeMinutes: null,
        weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
        todos: [],
      }),
    );
  });

  it("allows clearing snooze back to None after selecting a duration", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <AlarmEditorDialog
        open
        initialTemplate={{
          id: "tpl-edit",
          alarmTime: "09:15",
          snoozeMinutes: 10,
          isEnabled: true,
          weekdays: ["mon"],
          todos: [],
        }}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    expect(screen.getByRole("radio", { name: "10 min" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "None" }));
    expect(screen.getByRole("radio", { name: "None" })).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "tpl-edit",
        snoozeMinutes: null,
      }),
    );
  });

  it("defaults repeat days to Mon-Sat (all except Sunday) and toggles days cleanly", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <AlarmEditorDialog
        open
        initialTemplate={null}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    expect(screen.getByRole("button", { name: "Monday" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Saturday" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Sunday" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await user.click(screen.getByRole("button", { name: "Monday" }));
    await user.click(screen.getByRole("button", { name: "Sunday" }));

    await user.click(screen.getByRole("radio", { name: "5 min" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        snoozeMinutes: 5,
        weekdays: ["tue", "wed", "thu", "fri", "sat", "sun"],
        todos: [],
      }),
    );
  });

  it("pre-fills default snooze time and default notes for a new alarm", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <AlarmEditorDialog
        open
        initialTemplate={null}
        defaultSnoozeMinutes={15}
        defaultNotes={[{ id: "def-1", label: "Notebook" }]}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    expect(screen.getByRole("radio", { name: "15 min" })).toBeChecked();
    expect(screen.getByText("Notebook")).toBeInTheDocument();

    const saveButton = screen.getByRole("button", { name: "Save" });
    expect(saveButton).toBeEnabled();
    await user.click(saveButton);

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        snoozeMinutes: 15,
        todos: [
          expect.objectContaining({
            label: "Notebook",
          }),
        ],
      }),
    );
    const savedCall = onSave.mock.calls[0]?.[0];
    expect(savedCall.todos[0]?.id).not.toBe("def-1");
  });
});
