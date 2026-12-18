import type { Meta, StoryObj } from "@storybook/react-vite";

const COLOR_ROLES = [
  {
    name: "primary",
    cssVar: "--md-sys-color-primary",
    bgClass: "bg-primary text-on-primary",
  },
  {
    name: "primary-container",
    cssVar: "--md-sys-color-primary-container",
    bgClass: "bg-primary-container text-on-primary-container",
  },
  {
    name: "secondary-container",
    cssVar: "--md-sys-color-secondary-container",
    bgClass: "bg-secondary-container text-on-secondary-container",
  },
  {
    name: "surface",
    cssVar: "--md-sys-color-surface",
    bgClass: "bg-surface text-on-surface",
  },
  {
    name: "surface-container",
    cssVar: "--md-sys-color-surface-container",
    bgClass: "bg-surface-container text-on-surface",
  },
  {
    name: "surface-high",
    cssVar: "--md-sys-color-surface-container-high",
    bgClass: "bg-surface-high text-on-surface",
  },
  {
    name: "error-container",
    cssVar: "--md-sys-color-error-container",
    bgClass: "bg-error-container text-on-error-container",
  },
  {
    name: "success-container",
    cssVar: "--md-sys-color-success-container",
    bgClass: "bg-success-container text-on-success-container",
  },
  {
    name: "warning-container",
    cssVar: "--md-sys-color-warning-container",
    bgClass: "bg-warning-container text-on-warning-container",
  },
] as const;

function TokensShowcase() {
  return (
    <div className="w-[680px] space-y-6 rounded-3xl border border-outline-variant bg-surface p-6 text-on-surface shadow-level-1">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Material 3 Indigo Semantic Tokens
        </h2>
        <p className="text-sm text-on-surface-variant">
          Switch between Indigo Light and Indigo Dark using the Storybook
          toolbar.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {COLOR_ROLES.map((role) => (
          <div
            key={role.name}
            className={`rounded-2xl border border-outline-variant/40 p-3.5 ${role.bgClass}`}
          >
            <div className="text-xs font-semibold">{role.name}</div>
            <div className="mt-1 text-[11px] opacity-80">{role.cssVar}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const meta: Meta<typeof TokensShowcase> = {
  title: "Foundations/Semantic Tokens",
  component: TokensShowcase,
};

export default meta;
type Story = StoryObj<typeof TokensShowcase>;

export const IndigoPalette: Story = {};
