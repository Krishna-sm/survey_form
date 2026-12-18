import type { Preview } from "@storybook/react-vite";
import "./storybook.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Material 3 Indigo Theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Indigo Light", icon: "sun" },
          { value: "dark", title: "Indigo Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === "dark" ? "dark" : "light";
      if (typeof document !== "undefined") {
        document.documentElement.dataset.theme = theme;
        document.documentElement.classList.toggle("dark", theme === "dark");
      }
      return Story();
    },
  ],
  parameters: {
    layout: "centered",
  },
};

export default preview;
