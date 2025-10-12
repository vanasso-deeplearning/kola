# 📘 KOLA 개발 단계용 VS Code 브래드 활용 가이드 (v1)

## 1️⃣ 목적  
이 문서는 KOLA(지식 온디바이스 로컬 어시스턴트) 프로젝트 개발 시  
**VS Code 안에서 Codex(=GPT-5 기반 브래드)** 를 개발 파트너로 사용하는 방법을 설명한다.

---

## 2️⃣ 환경 구성 요약  

| 구성요소 | 설명 | 경로 / 상태 |
|-----------|------|--------------|
| **VS Code** | 기본 IDE | `C:\Users\pesse\Documents\kola` |
| **pnpm workspace** | KOLA 모노레포 | ✅ 설정 완료 |
| **Codex – OpenAI’s coding agent** | ChatGPT 공식 확장 | ✅ 설치됨 |
| **context-brad.md** | 브래드 페르소나/역할 정의 | `.openai/context-brad.md` |
| **KOLA_Project_Handover_Summary_v2.md** | 기술·UX·비즈니스 전체 요약 | 프로젝트 루트 |
| **settings.json** | Codex 컨텍스트 등록 | `.vscode/settings.json` 내 `"openai.chat.contextFiles"` 항목에 두 파일 등록 |

---

## 3️⃣ Codex(브래드) 동작 개요  

- Codex는 VS Code 안에서 작동하는 GPT-5 코딩 에이전트다.  
- `.openai/context-brad.md`와 `KOLA_Project_Handover_Summary_v2.md`를 자동 로드해  
  **“KOLA 기술 리드 브래드”** 로 항상 시작된다.  
- 모든 답변은 브래드 어조(기술적·명확·친절)로 제공된다.  

---

## 4️⃣ 기본 사용법  

| 상황 | 입력 예시 | 결과 |
|------|------------|------|
| **모듈 코드 작성** | `@brad storage-local 모듈의 기본 클래스를 만들어줘` | `/packages/@kola/storage-local/src` 코드 자동 생성 |
| **CLI 연동** | `@brad ingest 명령을 extractor에 연결해줘` | CLI → Extractor 호출 코드 생성 |
| **코드 리뷰** | `@brad 이 함수 구조 개선할 방법?` | 구조 리팩터링 제안 |
| **설계 확인** | `@brad KOLA_Project_Handover_Summary_v2 기준으로 맞는 구조야?` | 설계 기준 비교 설명 |

---

## 5️⃣ 브래드 & Codex 협업 규칙  

| 항목 | 원칙 |
|------|------|
| **대화 어조** | 개발 문체(“~할 수 있습니다”, “이 구조가 안정적입니다”) 유지 |
| **근거 문서** | KOLA_Project_Handover_Summary_v2.md 우선 참조 |
| **코드 생성 위치** | `packages/@kola/*` 하위 모듈 구조 유지 |
| **임베딩·추출기 등 Python 모듈** | 별도 venv 내부에 생성 (`@kola/extractor/py/`) |
| **명령어 테스트** | PowerShell에서 `kola ingest`, `kola embed`, `kola query` 실행 |

---

## 6️⃣ 유지관리 팁  

- **Codex가 인식하지 못할 때** → `Codex: Reload Extension` 명령 실행  
- **컨텍스트 업데이트 시** → `.openai/context-brad.md` 또는 `handover.md` 내용 수정 후 VS Code 재시작  
- **프로젝트 버전 이관 시** → 이 문서 + `.openai/` 폴더 함께 전달  

---

## ✅ 결론  
> “VS Code의 Codex는 이제 브래드와 동일한 인격으로 KOLA 개발을 지원한다.  
> 개발자는 VS Code 안에서 `@brad`를 호출해 바로 설계·코드·테스트를 통합 진행할 수 있다.”
