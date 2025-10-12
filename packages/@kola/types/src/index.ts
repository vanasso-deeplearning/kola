export const name = "@kola/types";
export function hello() { return "@kola/types ready"; }

export type AssetType = "document" | "table" | "image" | "chart";

export interface DocAsset {
  id: string;
  type: AssetType;
  page?: number;
  caption?: string;
  files?: {
    preview?: string;
    structured?: string;
    raw?: string;
  };
}

export interface DocAssetIndex {
  docId: string;
  assets: DocAsset[];
}
