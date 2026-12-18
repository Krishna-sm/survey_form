import fs from "node:fs";
import path from "node:path";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const GLOSSARY_PATH = path.join(ROOT_DIR, "docs", "glossary.md");

const SCAN_ROOTS = [
  path.join(ROOT_DIR, "apps", "desktop", "src", "features"),
  path.join(ROOT_DIR, "packages", "ui", "src", "components"),
];

const USER_ATTR_PATTERN =
  /\b(?:placeholder|aria-label|title|label|description)\s*=\s*(?:"([^"]+)"|\{\s*"([^"]+)"\s*\})/g;

/** Parse the "## Avoided Words" markdown table from docs/glossary.md. */
export function loadAvoidRules(glossaryPath = GLOSSARY_PATH) {
  const markdown = fs.readFileSync(glossaryPath, "utf8");
  const lines = markdown.split(/\r?\n/);
  const rules = [];
  let inAvoidSection = false;

  for (const line of lines) {
    if (line.startsWith("## Avoided Words")) {
      inAvoidSection = true;
      continue;
    }
    if (inAvoidSection && line.startsWith("## ")) break;
    if (!inAvoidSection || !line.startsWith("|")) continue;

    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length < 2) continue;

    const [word, preferred, context = ""] = cells;
    if (
      !word ||
      word.toLowerCase() === "avoid" ||
      /^-+$/.test(word.replace(/\s+/g, ""))
    ) {
      continue;
    }

    rules.push({ word: word.toLowerCase(), preferred, context });
  }

  return rules;
}

function walkFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, files);
    } else if (
      (entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx")) ||
      entry.name.endsWith(".mdx")
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

function lineNumberAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

/** Extract user-visible strings: label attributes and JSX child text/ternary strings. */
export function extractVisibleCopy(source) {
  const cleaned = source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/=>/g, "  ");
  const items = [];

  for (const match of cleaned.matchAll(USER_ATTR_PATTERN)) {
    const value = match[1] ?? match[2];
    if (value) {
      items.push({
        text: value,
        line: lineNumberAt(cleaned, match.index ?? 0),
      });
    }
  }

  const returnIndex = cleaned.indexOf("return (");
  if (returnIndex === -1) return items;
  const jsxSlice = cleaned.slice(returnIndex);
  const baseLine = lineNumberAt(cleaned, returnIndex) - 1;

  for (const match of jsxSlice.matchAll(/>([^<>]+)</g)) {
    const rawSegment = match[1];
    const line = baseLine + lineNumberAt(jsxSlice, match.index ?? 0);

    // Strip balanced {...} expressions and ignore fragments ending mid-JS expression.
    const withoutBalancedBraces = rawSegment.replace(/\{[^{}]*\}/g, " ");
    if (!/[{}();=]/.test(withoutBalancedBraces)) {
      const textOnly = withoutBalancedBraces.trim();
      if (textOnly) {
        items.push({ text: textOnly, line });
      }
    }

    // Check quoted string literals inside inline JSX ternary/interpolation expressions.
    for (const expr of rawSegment.matchAll(/\{([^}]*)\}/g)) {
      if (/[;\n]/.test(expr[1])) continue;
      for (const str of expr[1].matchAll(/"([^"]+)"/g)) {
        items.push({ text: str[1], line });
      }
    }
  }

  return items;
}

/** Extract Storybook meta titles and story export names for glossary validation. */
export function extractStoryCopy(source) {
  const items = [];
  for (const match of source.matchAll(/\btitle\s*[:=]\s*"([^"]+)"/g)) {
    items.push({
      text: match[1].replace(/[/_-]/g, " "),
      line: lineNumberAt(source, match.index ?? 0),
    });
  }
  for (const match of source.matchAll(
    /export\s+const\s+([A-Z][A-Za-z0-9]*)\s*:\s*Story/g,
  )) {
    const spaced = match[1].replace(/([a-z0-9])([A-Z])/g, "$1 $2");
    items.push({
      text: spaced,
      line: lineNumberAt(source, match.index ?? 0),
    });
  }
  for (const match of source.matchAll(/^#{1,3}\s+(.+)$/gm)) {
    items.push({
      text: match[1],
      line: lineNumberAt(source, match.index ?? 0),
    });
  }
  return items;
}

export function checkLabels() {
  const rules = loadAvoidRules();
  const files = SCAN_ROOTS.flatMap((root) => walkFiles(root));
  const appComponentsDir = path.join(
    ROOT_DIR,
    "apps",
    "desktop",
    "src",
    "components",
  );
  files.push(...walkFiles(appComponentsDir));
  const tokensDir = path.join(ROOT_DIR, "packages", "ui", "src", "tokens");
  files.push(...walkFiles(tokensDir));
  const violations = [];

  for (const filePath of files) {
    const source = fs.readFileSync(filePath, "utf8");
    const isStoryOrDocs =
      filePath.endsWith(".stories.tsx") || filePath.endsWith(".mdx");
    const visibleItems = isStoryOrDocs
      ? extractStoryCopy(source)
      : extractVisibleCopy(source);

    for (const item of visibleItems) {
      for (const rule of rules) {
        const pattern = new RegExp(`\\b${rule.word}\\b`, "i");
        if (pattern.test(item.text)) {
          violations.push({
            file: path.relative(ROOT_DIR, filePath),
            line: item.line,
            word: rule.word,
            preferred: rule.preferred,
            text: item.text,
          });
        }
      }
    }
  }

  return { filesScanned: files.length, rulesCount: rules.length, violations };
}

if (import.meta.main) {
  const result = checkLabels();
  if (result.violations.length > 0) {
    console.error(
      `Found ${result.violations.length} avoided word violation(s) in UI labels:\n`,
    );
    for (const v of result.violations) {
      console.error(
        `  ${v.file}:${v.line} — avoid "${v.word}" in "${v.text}" (use: ${v.preferred})`,
      );
    }
    process.exit(1);
  }
  console.log(
    `✓ All UI labels valid across ${result.filesScanned} components (${result.rulesCount} glossary rules checked).`,
  );
}
