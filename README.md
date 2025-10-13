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

## To Do List 10.14
- extractTables·extractImages TODO 구현 방향 구체화: 사용할 파이프라인(예: Camelot, PyMuPDF 등)과 출력 포맷 합의
- Python 추출 파이프라인 실행 방식 결정: child_process로 호출할지 상시 서비스로 둘지 비교 정리
- Python 환경 스펙/필수 패키지 정의하고 셋업 스크립트 초안 작성
- Python ↔ Node JSON I/O 계약 초안 작성: 요청/응답 필드, 에러 형식, 버전 태그
- 자산 파일 최종 저장 구조 문서화: 문서/테이블/이미지 별 경로 규칙과 정리 주체 명시
- 새 CI 워크플로 설명 README 섹션 추가(스모크 테스트 목적과 실행 방법 포함)
