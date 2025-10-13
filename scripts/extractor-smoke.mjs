import { rm, readFile, stat } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import { extractDocAssets } from "../packages/@kola/extractor/dist/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const samplePdf = path.join(projectRoot, "samples", "sample.pdf");
const outDir = path.join(projectRoot, "tmp", "extractor-smoke");
const knowledgeId = "demo-smoke";

async function main() {
  console.log("Running extractor smoke test...");
  await ensureSamplePdf();

  await rm(outDir, { recursive: true, force: true });

  const index = await extractDocAssets({
    knowledgeId,
    inputPdfPath: samplePdf,
    outDir,
  });

  const knowledgeRoot = path.join(outDir, "knowledge", knowledgeId);
  const indexPath = path.join(knowledgeRoot, "DocAssetIndex.json");
  const pdfPath = path.join(knowledgeRoot, index.assets[0].files.raw);

  const indexContents = JSON.parse(
    await readFile(indexPath, { encoding: "utf-8" }),
  );

  if (indexContents.docId !== index.docId) {
    throw new Error(
      `DocAssetIndex mismatch: expected docId ${index.docId}, found ${indexContents.docId}`,
    );
  }

  await stat(pdfPath);

  console.log("Smoke test complete.");
  console.log(`  DocAssetIndex: ${indexPath}`);
  console.log(`  Raw PDF copy:  ${pdfPath}`);
}

async function ensureSamplePdf() {
  try {
    await stat(samplePdf);
  } catch {
    throw new Error(
      `Sample PDF not found at ${samplePdf}. Update the path or add the fixture.`,
    );
  }
}

main().catch((err) => {
  console.error("Smoke test failed:");
  console.error(err);
  process.exitCode = 1;
});
