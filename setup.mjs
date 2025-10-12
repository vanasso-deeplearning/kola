// setup.mjs
// KOLA monorepo scaffolder for Windows/VS Code + pnpm
// Usage:
//   1) Ensure Node.js (>=18) and pnpm are installed
//   2) mkdir kola && cd kola
//   3) node path\to\setup.mjs
//   4) pnpm install

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const log = (msg) => console.log(`[scaffold] ${msg}`);
const write = (p, content) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  log(`write ${path.relative(process.cwd(), p)}`);
};

const ensureEmptyRootPackage = () => {
  const rootPkg = path.resolve(process.cwd(), 'package.json');
  if (fs.existsSync(rootPkg)) {
    log('package.json already exists, will update fields (non-destructive).');
    const pkg = JSON.parse(fs.readFileSync(rootPkg, 'utf8'));
    pkg.private = true;
    pkg.name = pkg.name || 'kola';
    pkg.version = pkg.version || '0.1.0';
    pkg.packageManager = pkg.packageManager || 'pnpm@9';
    pkg.scripts = Object.assign({
      build: "pnpm -r run build",
      dev: "pnpm --filter @kola/desktop run dev",
      lint: "pnpm -r run lint",
      test: "pnpm -r run test",
      clean: "pnpm -r run clean"
    }, pkg.scripts || {});
    fs.writeFileSync(rootPkg, JSON.stringify(pkg, null, 2));
  } else {
    const pkg = {
      name: "kola",
      private: true,
      version: "0.1.0",
      packageManager: "pnpm@9",
      scripts: {
        build: "pnpm -r run build",
        dev: "pnpm --filter @kola/desktop run dev",
        lint: "pnpm -r run lint",
        test: "pnpm -r run test",
        clean: "pnpm -r run clean"
      }
    };
    fs.writeFileSync(rootPkg, JSON.stringify(pkg, null, 2));
    log('created root package.json');
  }
};

const writeWorkspace = () => {
  const w = 'packages:\n  - "packages/*"\n  - "packages/@kola/*"\n';
  write(path.resolve(process.cwd(), 'pnpm-workspace.yaml'), w);
};

const writeGitIgnore = () => {
  const gi = `node_modules/
dist/
coverage/
.DS_Store
*.log
.temp/
.vscode/*
!.vscode/extensions.json
!.vscode/settings.json
`;
  write(path.resolve(process.cwd(), '.gitignore'), gi);
};

const writeEditorConfig = () => {
  const ec = `root = true

[*]
indent_style = space
indent_size = 2
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true
`;
  write(path.resolve(process.cwd(), '.editorconfig'), ec);
};

const writeVSCode = () => {
  const settings = `{
  "typescript.tsdk": "node_modules/typescript/lib",
  "editor.tabSize": 2,
  "eslint.validate": ["javascript", "typescript"]
}`;
  const extensions = `{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode"
  ]
}`;
  write(path.resolve(process.cwd(), '.vscode/settings.json'), settings);
  write(path.resolve(process.cwd(), '.vscode/extensions.json'), extensions);
};

const writeTSBase = () => {
  const base = {
    "compilerOptions": {
      "target": "ES2021",
      "module": "ESNext",
      "moduleResolution": "Bundler",
      "declaration": true,
      "outDir": "dist",
      "rootDir": "src",
      "strict": true,
      "esModuleInterop": true,
      "skipLibCheck": true
    }
  };
  write(path.resolve(process.cwd(), 'tsconfig.base.json'), JSON.stringify(base, null, 2));
};

const packages = [
  "@kola/types",
  "@kola/state",
  "@kola/extractor",
  "@kola/normalizer",
  "@kola/chunker",
  "@kola/storage-local",
  "@kola/embeddings",
  "@kola/vectorstore",
  "@kola/retriever",
  "@kola/rag",
  "@kola/answer-renderer",
  "@kola/server",
  "@kola/engine",
  "@kola/cli",
  "@kola/ui",
  "@kola/ui-statemachine",
  "@kola/desktop",
  "@kola/license",
  "@kola/fuse",
  "@kola/devtools",
  "@kola/testkit"
];

const basePackageJson = (name) => ({
  name,
  version: "0.1.0",
  private: false,
  type: "module",
  main: "dist/index.js",
  types: "dist/index.d.ts",
  scripts: {
    build: "tsc -b",
    clean: "rimraf dist tsconfig.tsbuildinfo",
    lint: "echo \"(add eslint later)\"",
    test: "echo \"(add vitest/jest later)\""
  },
  dependencies: {},
  devDependencies: {
    "typescript": "^5.6.3",
    "rimraf": "^6.0.1"
  }
});

const packageTsconfig = `{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true
  },
  "include": ["src"]
}`;

const indexTs = (name) => `export const name = "${name}";
export function hello() { return "${name} ready"; }
`;

const specialAdjustments = (name, pkg) => {
  // UI packages might need react in future, but keep lean for now.
  if (name === "@kola/ui" || name === "@kola/desktop") {
    // placeholder to add react/electron in later steps
  }
  if (name === "@kola/cli") {
    pkg.bin = { "kola": "dist/cli.js" };
  }
  return pkg;
};

const createPackages = () => {
  for (const name of packages) {
    const dir = path.resolve(process.cwd(), 'packages', name);
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    const pkg = specialAdjustments(name, basePackageJson(name));
    write(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
    write(path.join(dir, 'tsconfig.json'), packageTsconfig);
    const entry = name === "@kola/cli" ? `#!/usr/bin/env node
import { hello } from "@kola/types";
console.log("KOLA CLI:", hello());
` : indexTs(name);
    write(path.join(dir, 'src', name === "@kola/cli" ? 'cli.ts' : 'index.ts'), entry);
  }
};

const writeReadme = () => {
  const readme = `# KOLA Monorepo

Local RAG system (KOLA) — Windows/VS Code friendly scaffold.

## Quick Start
1. Install Node.js (>=18) & pnpm
2. Create a folder and run the scaffold:
   \`\`\`powershell
   mkdir kola; cd kola
   node .\\setup.mjs
   pnpm install
   \`\`\`
3. Build all packages:
   \`\`\`powershell
   pnpm build
   \`\`\`

## Workspace Layout
- packages/@kola/* — modular packages (types, extractor, cli, etc)
- shared configs — tsconfig.base.json, .editorconfig, .gitignore, .vscode/*

> Next steps: add real deps per package (react/electron for UI, fastify/express or fastapi-bridge for server).
`;
  write(path.resolve(process.cwd(), 'README.md'), readme);
};

const init = () => {
  log('Starting KOLA scaffold…');

  ensureEmptyRootPackage();
  writeWorkspace();
  writeGitIgnore();
  writeEditorConfig();
  writeVSCode();
  writeTSBase();
  createPackages();
  writeReadme();

  // Initialize pnpm workspace if pnpm exists
  try {
    execSync('pnpm -v', { stdio: 'ignore' });
    log('pnpm detected. Initializing workspace metadata…');
    // Nothing heavy here; user runs `pnpm install` themselves.
  } catch {
    log('pnpm not found. Please install pnpm before running `pnpm install`.');
  }

  log('Done. Next:\n  pnpm install\n  pnpm build\n  pnpm -r run test');
};

init();
