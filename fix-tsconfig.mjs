// fix-tsconfig.mjs
// Normalize KOLA monorepo tsconfig settings to avoid TS6059 on Windows.
// Usage (from repo root):
//   node fix-tsconfig.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJSON = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2));

const ensureCompilerOptions = (json) => {
  if (!json.compilerOptions) json.compilerOptions = {};
  return json.compilerOptions;
};

const repoRoot = process.cwd();
const baseTs = path.join(repoRoot, 'tsconfig.base.json');

// 1) Remove rootDir from base tsconfig
if (fs.existsSync(baseTs)) {
  const base = readJSON(baseTs);
  if (base.compilerOptions && 'rootDir' in base.compilerOptions) {
    delete base.compilerOptions.rootDir;
    console.log('[fix] removed rootDir from tsconfig.base.json');
    writeJSON(baseTs, base);
  } else {
    console.log('[fix] tsconfig.base.json already OK');
  }
} else {
  console.warn('[warn] tsconfig.base.json not found');
}

// 2) For each packages/*/tsconfig.json: set rootDir="./src", outDir="dist", include=["src"]
const packagesDir = path.join(repoRoot, 'packages');
if (!fs.existsSync(packagesDir)) {
  console.warn('[warn] packages/ not found');
  process.exit(0);
}

const walk = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (name === 'tsconfig.json') {
      try {
        const cfg = readJSON(full);
        const co = ensureCompilerOptions(cfg);
        co.rootDir = './src';
        co.outDir = 'dist';
        if (!cfg.include) cfg.include = ['src'];
        writeJSON(full, cfg);
        console.log('[fix] patched', path.relative(repoRoot, full));
      } catch (e) {
        console.error('[error] failed to patch', full, e.message);
      }
    }
  }
};

walk(packagesDir);

console.log('\nDone. Now run:\n  pnpm install\n  pnpm -r run build\n');
