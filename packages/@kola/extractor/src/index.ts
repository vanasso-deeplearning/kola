import { copyFile, mkdir, stat, writeFile } from "fs/promises";
import path from "path";

import type { DocAsset, DocAssetIndex } from "@kola/types";

const DOC_INDEX_FILENAME = "DocAssetIndex.json";

export interface ExtractOptions {
  knowledgeId: string;
  inputPdfPath: string;
  outDir?: string;
}

/**
 * Copies a source PDF into the knowledge asset directory and emits a draft DocAssetIndex.
 * @throws Error when the input PDF is missing or not a PDF file.
 */
export async function extractDocAssets(
  opts: ExtractOptions,
): Promise<DocAssetIndex> {
  if (!opts) {
    throw new Error("extractDocAssets: options argument is required");
  }

  const knowledgeId = opts.knowledgeId?.trim();
  if (!knowledgeId) {
    throw new Error("extractDocAssets: knowledgeId must be a non-empty string");
  }

  if (!opts.inputPdfPath) {
    throw new Error("extractDocAssets: inputPdfPath is required");
  }

  const resolvedInput = path.resolve(opts.inputPdfPath);
  const inputExt = path.extname(resolvedInput).toLowerCase();
  if (inputExt !== ".pdf") {
    throw new Error(
      `extractDocAssets: expected a PDF file but received "${opts.inputPdfPath}"`,
    );
  }

  try {
    await stat(resolvedInput);
  } catch {
    throw new Error(
      `extractDocAssets: input PDF not found at "${opts.inputPdfPath}"`,
    );
  }

  const outputRoot = resolveOutputRoot(opts.outDir);
  const knowledgeRoot = path.join(outputRoot, "knowledge", knowledgeId);
  const assetsDir = path.join(knowledgeRoot, "assets");

  await mkdir(assetsDir, { recursive: true });

  const baseName = path.basename(resolvedInput, inputExt);
  const targetFileName = `${baseName}.pdf`;
  const targetPath = path.join(assetsDir, targetFileName);

  await copyFile(resolvedInput, targetPath);

  const extractionContext: ExtractionContext = {
    knowledgeId,
    baseName,
    sourcePdfPath: resolvedInput,
    assetsDir,
  };

  const tableAssets = await extractTables(extractionContext);
  const imageAssets = await extractImages(extractionContext);

  const assets: DocAsset[] = [
    {
      id: `${knowledgeId}_${baseName}_doc`,
      type: "document",
      files: {
        raw: path.relative(knowledgeRoot, targetPath),
      },
    },
    ...tableAssets,
    ...imageAssets,
  ];

  const index: DocAssetIndex = {
    docId: `${knowledgeId}:${baseName}`,
    assets,
  };

  const indexPath = path.join(knowledgeRoot, DOC_INDEX_FILENAME);
  await writeFile(indexPath, JSON.stringify(index, null, 2), "utf-8");

  return index;
}

interface ExtractionContext {
  knowledgeId: string;
  baseName: string;
  sourcePdfPath: string;
  assetsDir: string;
}

async function extractTables(
  _context: ExtractionContext,
): Promise<DocAsset[]> {
  // TODO: integrate Camelot/PyMuPDF pipeline to produce table assets.
  return [];
}

async function extractImages(
  _context: ExtractionContext,
): Promise<DocAsset[]> {
  // TODO: integrate image/diagram detection and preview generation.
  return [];
}

function resolveOutputRoot(outDir?: string): string {
  if (outDir && outDir.trim().length > 0) {
    return path.resolve(outDir);
  }

  const envDir = process.env.KOLA_DATA_DIR;
  if (envDir && envDir.trim().length > 0) {
    return path.resolve(envDir);
  }

  const userProfile = process.env.USERPROFILE || process.env.HOME;
  if (!userProfile) {
    throw new Error(
      "extractDocAssets: unable to determine default data directory; set KOLA_DATA_DIR",
    );
  }

  return path.resolve(path.join(userProfile, "Documents", "kola_data"));
}
