import path from "node:path";
import { extractDocAssets } from "../packages/@kola/extractor/dist/index.js";

const pdfArg = process.argv[2];

try {
  const inputPdfPath = path.resolve(pdfArg ?? "samples/sample.pdf");

  const out = await extractDocAssets({
    knowledgeId: "demo",
    inputPdfPath,
  });

  console.log(JSON.stringify(out, null, 2));
} catch (error) {
  console.error(error);
  process.exit(1);
}
