import { inventions } from "../packages/catalog/src/index.ts";

const ids = inventions.map((item) => item.id);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
const missingSources = inventions.filter((item) => item.sources.length === 0);
const malformedSources = inventions.flatMap((item) => item.sources.filter((source) => !/^https:\/\//.test(source.url)).map((source) => `${item.id}: ${source.url}`));
const futureWithoutConfidence = inventions.filter((item) => item.type === "projection" && !item.confidence);
const futureWithoutWarning = inventions.filter((item) => item.type === "projection" && item.status !== "hypothèse");
const missingImageSearchTerms = inventions.filter((item) => !item.imageSearchTerms || item.imageSearchTerms.trim().length < 8);

if (duplicates.length || missingSources.length || malformedSources.length || futureWithoutConfidence.length || futureWithoutWarning.length || missingImageSearchTerms.length) {
  console.error({ duplicates, missingSources: missingSources.map((item) => item.id), malformedSources, futureWithoutConfidence: futureWithoutConfidence.map((item) => item.id), futureWithoutWarning: futureWithoutWarning.map((item) => item.id), missingImageSearchTerms: missingImageSearchTerms.map((item) => item.id) });
  process.exitCode = 1;
} else {
  console.log(`Catalogue validé : ${inventions.length} pièces, ${ids.length} identifiants uniques, sources présentes.`);
}
