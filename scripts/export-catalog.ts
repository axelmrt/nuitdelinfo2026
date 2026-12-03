import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { categories, inventions } from "../packages/catalog/src/index.ts";

const outputDirectory = fileURLToPath(new URL("../apps/web/public/data/", import.meta.url));
await mkdir(outputDirectory, { recursive: true });

const payload = {
  name: "Musée des Inventions",
  language: "fr",
  generatedAt: new Date().toISOString(),
  count: inventions.length,
  categories,
  inventions,
};

await writeFile(
  `${outputDirectory}/inventions.json`,
  `${JSON.stringify(payload, null, 2)}\n`,
  "utf8",
);

console.log(`Catalogue JSON exporté : ${inventions.length} inventions.`);
