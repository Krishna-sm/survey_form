import type { Meta, StoryObj } from "@storybook/react-vite";
import { buildSeedAlarmTemplates } from "../../../../scripts/seed-data";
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
      initialTemplate={buildSeedAlarmTemplates()[0] ?? null}
      onClose={() => {}}
      onSave={() => {}}
      onDelete={() => {}}
    />
  ),
};

export const EmptyNewTemplate: Story = {
  render: () => (
    <AlarmEditorDialog
      open
      initialTemplate={null}
      onClose={() => {}}
      onSave={() => {}}
    />
  ),
};
