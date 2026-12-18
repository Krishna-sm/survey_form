import type { Meta, StoryObj } from "@storybook/react-vite";
import { Typography, type TypographyVariant } from "./typography";

const VARIANTS: TypographyVariant[] = [
  "display-sm",
  "headline-lg",
  "headline-md",
  "title-lg",
  "title-md",
  "body-lg",
  "body-md",
  "label-lg",
  "label-md",
];

const meta: Meta<typeof Typography> = {
  title: "Design System/Data Display/Typography",
  component: Typography,
  args: {
    children: "11 AM Meeting Prep",
    variant: "title-lg",
    tone: "default",
  },
};

export default meta;
type Story = StoryObj<typeof Typography>;

export const Default: Story = {};

export const TypeScale: Story = {
  render: () => (
    <div className="w-[560px] space-y-3 rounded-3xl border border-outline-variant bg-surface-low p-6">
      {VARIANTS.map((variant) => (
        <div
          key={variant}
          className="flex items-baseline justify-between gap-4 border-b border-outline-variant/40 pb-2"
        >
          <Typography variant={variant}>{variant} — Meeting Prep</Typography>
          <Typography variant="label-sm" tone="muted">
            {variant}
          </Typography>
        </div>
      ))}
    </div>
  ),
};

export const Tones: Story = {
  render: () => (
    <div className="space-y-2 rounded-2xl bg-surface-container p-5">
      <Typography tone="default">Default on-surface text</Typography>
      <Typography tone="muted">Muted secondary text</Typography>
      <Typography tone="primary">Primary highlight</Typography>
      <Typography tone="success">Completed checklist status</Typography>
      <Typography tone="warning">Snoozed reminder status</Typography>
      <Typography tone="error">Required item missing</Typography>
    </div>
  ),
};
