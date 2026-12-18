import type { Meta, StoryObj } from "@storybook/react-vite";
import { buildSeedAlarmTemplates } from "../../../../scripts/seed-data";
import { AlarmEditorDialog } from "./alarm-editor-dialog";

const meta: Meta<typeof AlarmEditorDialog> = {
  title: "Desktop/Alarms/Alarm Editor",
  component: AlarmEditorDialog,
  parameters: {
    docs: {
      story: {
        iframeHeight: "560px",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AlarmEditorDialog>;

export const EditAlarm: Story = {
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

export const NewAlarm: Story = {
  render: () => (
    <AlarmEditorDialog
      open
      initialTemplate={null}
      onClose={() => {}}
      onSave={() => {}}
    />
  ),
};
