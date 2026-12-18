import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSeedAlarmTemplates } from "./seed-data";

async function runSeed() {
  const templates = buildSeedAlarmTemplates();
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const outDir = join(scriptDir, "..", ".seed");
  const outFile = join(outDir, "alarm-templates.json");

  await mkdir(outDir, { recursive: true });
  await writeFile(outFile, `${JSON.stringify(templates, null, 2)}\n`, "utf8");

  console.log(`Seeded ${templates.length} alarm templates -> ${outFile}`);
  console.log(
    `\nTo load into WebView/browser localStorage:\nlocalStorage.setItem("daily-survey.alarm-templates.v1", ${JSON.stringify(JSON.stringify(templates))});`,
  );
}

await runSeed();
