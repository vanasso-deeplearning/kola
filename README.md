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

## To Do List 10.12
1. Python 실행 방식(child_process vs. 상시 서비스)
2. Python 환경 스펙과 의존 패키지
3. Python ↔ Node 간 JSON I/O 계약
4. 자산 파일을 누가 어느 위치에 기록할지
