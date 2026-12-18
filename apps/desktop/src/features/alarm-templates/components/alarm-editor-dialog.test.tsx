import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AlarmEditorDialog } from "./alarm-editor-dialog";

describe("AlarmEditorDialog", () => {
  it("adds checklist todos and saves new alarm template", async () => {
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

    const todoInput = screen.getByLabelText("Todo item");
    await user.type(todoInput, "Notepad");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Notepad")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        alarmTime: "10:45",
        snoozeMinutes: 10,
        todos: expect.arrayContaining([
          expect.objectContaining({ label: "Pitch" }),
          expect.objectContaining({ label: "Notepad" }),
        ]),
      }),
    );
  });
});
