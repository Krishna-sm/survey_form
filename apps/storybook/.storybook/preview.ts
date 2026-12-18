import {
  DocsContainer,
  type DocsContainerProps,
} from "@storybook/addon-docs/blocks";
import type { Preview } from "@storybook/react-vite";
import { createElement, useEffect, useState } from "react";
import { themes } from "storybook/theming";
import "./storybook.css";

type ColorMode = "light" | "dark";

function applyThemeToDocument(
  doc: Document,
  mode: ColorMode,
  markDocs = false,
) {
  doc.documentElement.dataset.theme = mode;
  doc.documentElement.classList.toggle("dark", mode === "dark");
  if (markDocs) {
    doc.documentElement.dataset.docsTheme = mode;
  }
}

const observedFrames = new WeakSet<HTMLIFrameElement>();

function syncEmbeddedStoryIframes(mode: ColorMode) {
  if (typeof document === "undefined") return;
  for (const frame of document.querySelectorAll<HTMLIFrameElement>(
    'iframe[id^="iframe--"]',
  )) {
    const syncFrame = () => {
      const currentMode: ColorMode =
        document.documentElement.dataset.docsTheme === "dark" ? "dark" : mode;
      try {
        if (frame.contentDocument) {
          applyThemeToDocument(frame.contentDocument, currentMode);
        }
      } catch {
        // Ignore inaccessible cross-origin frames.
      }
    };
    syncFrame();
    if (!observedFrames.has(frame)) {
      observedFrames.add(frame);
      frame.addEventListener("load", syncFrame);
    }
  }
}

function getInitialThemeFromWindow(): ColorMode {
  if (typeof window === "undefined") return "light";
  try {
    const selfGlobals = new URLSearchParams(window.location.search).get(
      "globals",
    );
    if (selfGlobals?.includes("theme:dark")) return "dark";
    const parentDoc = window.parent !== window ? window.parent.document : null;
    const parentTheme =
      parentDoc?.documentElement?.dataset?.docsTheme ??
      parentDoc?.documentElement?.dataset?.theme;
    if (parentTheme === "dark") return "dark";
    const topGlobals = new URLSearchParams(
      window.top?.location.search ?? "",
    ).get("globals");
    if (topGlobals?.includes("theme:dark")) return "dark";
  } catch {
    // Ignore cross-origin access.
  }
  return "light";
}

function readThemeFromDocsContext(
  context: DocsContainerProps["context"],
): ColorMode {
  try {
    const primary = context.componentStories?.()[0];
    if (primary) {
      const storyTheme = context.getStoryContext(primary)?.globals?.theme;
      if (storyTheme === "dark") return "dark";
      if (storyTheme === "light") return "light";
    }
  } catch {
    // Fallback to window/parent theme when meta is standalone.
  }
  return getInitialThemeFromWindow();
}

function ThemedDocsContainer({ context, children }: DocsContainerProps) {
  const [mode, setMode] = useState<ColorMode>(() =>
    readThemeFromDocsContext(context),
  );

  // Set parent docs theme synchronously before child story iframes mount.
  if (typeof document !== "undefined") {
    applyThemeToDocument(document, mode, true);
  }

  useEffect(() => {
    applyThemeToDocument(document, mode, true);
    syncEmbeddedStoryIframes(mode);

    const observer = new MutationObserver(() => {
      syncEmbeddedStoryIframes(mode);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const handleGlobals = (payload: { globals?: { theme?: unknown } }) => {
      const next: ColorMode =
        payload?.globals?.theme === "dark" ? "dark" : "light";
      setMode(next);
      applyThemeToDocument(document, next, true);
      syncEmbeddedStoryIframes(next);
    };

    context.channel?.on("globalsUpdated", handleGlobals);
    context.channel?.on("setGlobals", handleGlobals);
    return () => {
      observer.disconnect();
      context.channel?.off("globalsUpdated", handleGlobals);
      context.channel?.off("setGlobals", handleGlobals);
    };
  }, [context, mode]);

  return createElement(
    DocsContainer,
    { context, theme: mode === "dark" ? themes.dark : themes.light },
    children,
  );
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color Theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: getInitialThemeFromWindow(),
  },
  decorators: [
    (Story, context) => {
      const inEmbeddedDocsFrame =
        typeof window !== "undefined" &&
        Boolean(window.frameElement?.id?.startsWith("iframe--"));
      const mode: ColorMode =
        context.globals.theme === "dark" ||
        (inEmbeddedDocsFrame && getInitialThemeFromWindow() === "dark")
          ? "dark"
          : "light";
      if (typeof document !== "undefined") {
        applyThemeToDocument(document, mode);
      }
      return Story();
    },
  ],
  parameters: {
    layout: "centered",
    docs: {
      container: ThemedDocsContainer,
      story: {
        inline: false,
        iframeHeight: "320px",
      },
    },
  },
};

export default preview;
