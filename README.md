# KOLA Monorepo

Local RAG system (KOLA) — Windows/VS Code friendly scaffold.

## Quick Start
1. Install Node.js (>=18) & pnpm
2. Create a folder and run the scaffold:
   ```powershell
   mkdir kola; cd kola
   node .\setup.mjs
   pnpm install
   ```
3. Build all packages:
   ```powershell
   pnpm build
   ```

## Workspace Layout
- packages/@kola/* — modular packages (types, extractor, cli, etc)
- shared configs — tsconfig.base.json, .editorconfig, .gitignore, .vscode/*

> Next steps: add real deps per package (react/electron for UI, fastify/express or fastapi-bridge for server).
