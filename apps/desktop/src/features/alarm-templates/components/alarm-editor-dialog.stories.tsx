import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_ALARM_TEMPLATES } from "../types/alarm-template";
import { AlarmEditorDialog } from "./alarm-editor-dialog";

const meta: Meta<typeof AlarmEditorDialog> = {
  title: "Desktop/AlarmTemplates/AlarmEditorDialog",
  component: AlarmEditorDialog,
};

export default meta;
type Story = StoryObj<typeof AlarmEditorDialog>;

export const EditMeetingTemplate: Story = {
  render: () => (
    <AlarmEditorDialog
      open
      initialTemplate={DEFAULT_ALARM_TEMPLATES[0] ?? null}
      onClose={() => {}}
      onSave={() => {}}
      onDelete={() => {}}
    />
  ),
};
