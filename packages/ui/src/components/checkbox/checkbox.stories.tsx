import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Checkbox } from "./checkbox";

const meta: Meta<typeof Checkbox.Root> = {
  title: "Design System/Inputs/Checkbox",
  component: Checkbox.Root,
};

export default meta;
type Story = StoryObj<typeof Checkbox.Root>;

export const Default: Story = {
  render: () => (
    <Checkbox.Field>
      <Checkbox.Root defaultChecked>
        <Checkbox.Indicator />
      </Checkbox.Root>
      <Checkbox.Label>Pitch Deck ready</Checkbox.Label>
    </Checkbox.Field>
  ),
};

export const MeetingChecklist: Story = {
  render: () => {
    const items = ["Pitch", "Pen", "Laptop", "Notepad"];
    const [selected, setSelected] = useState<Record<string, boolean>>({
      Pitch: true,
      Pen: false,
      Laptop: true,
      Notepad: false,
    });

    const checkedCount = Object.values(selected).filter(Boolean).length;
    const allChecked = checkedCount === items.length;
    const someChecked = checkedCount > 0 && !allChecked;

    return (
      <div className="w-72 space-y-3 rounded-3xl border border-outline-variant bg-surface-low p-5">
        <Checkbox.Field className="border-b border-outline-variant/60 pb-2.5">
          <Checkbox.Root
            checked={allChecked}
            indeterminate={someChecked}
            onCheckedChange={(checked) => {
              const next: Record<string, boolean> = {};
              for (const item of items) next[item] = checked;
              setSelected(next);
            }}
          >
            <Checkbox.Indicator />
          </Checkbox.Root>
          <Checkbox.Label className="font-medium">
            All Meeting Items ({checkedCount}/4)
          </Checkbox.Label>
        </Checkbox.Field>

        <div className="flex flex-col gap-2.5 pl-2">
          {items.map((item) => (
            <Checkbox.Field key={item}>
              <Checkbox.Root
                checked={selected[item]}
                onCheckedChange={(checked) =>
                  setSelected((prev) => ({ ...prev, [item]: checked }))
                }
              >
                <Checkbox.Indicator />
              </Checkbox.Root>
              <Checkbox.Label>{item}</Checkbox.Label>
            </Checkbox.Field>
          ))}
        </div>
      </div>
    );
  },
};
