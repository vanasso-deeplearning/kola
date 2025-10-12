# 📦 KOLA 프로젝트: 대화 이관 요약문 (v2 · 브래드 재시작용)

**대상:** 브래드(Brad)  
**작성 목적:** 이 파일은 이전 채팅방의 전체 대화 맥락을 요약한 문서로,  
새 채팅방에서 브래드가 동일한 기술 맥락으로 작업을 이어갈 수 있도록 하기 위함임.

---

## 🧭 1️⃣ 프로젝트 개요
- **프로젝트 코드명:** KOLA (Knowledge On-device Local Assistant)  
- **핵심 철학:** “AI를 클라우드에서 꺼내, 당신의 컴퓨터 안으로.”  
- **목표:** 모든 데이터·임베딩·LLM이 **사용자 PC 내부(Local)** 에서 작동하는 보안형 RAG 시스템 구축.

---

## ⚙️ 2️⃣ 기술 구조 요약 (브래드 담당)

### 🔹 시스템 버전 구분
| 버전 | 설명 | 목적 |
|------|------|------|
| **Simple RAG (단순버전)** | LangChain + VectorStore + OpenAI(또는 로컬 LLM) | MVP 구현 / 정확도 검증 |
| **LangGraph 버전** | Classifier + Visual/Table Retriever + Renderer | 표/이미지/그래프 등 멀티모달 확장 |
→ **1단계: Simple RAG 완성 → 2단계: LangGraph 확장**

### 🔹 패키지 계획
- `@rag-app/types` : 데이터 계약(Contract) 정의  
- `@kola/extractor` : PDF·표·이미지 추출기 (자체 개발, LlamaParse 미사용)  
- `@kola/vectorstore`, `@kola/embeddings` 등 확장 예정

### 🔹 PDF Extractor 세부 방향
- PyMuPDF / pdfplumber / Camelot / OpenCV / FastAPI 기반
- 표·이미지·그래프 자산화 → `DocAssetIndex` JSON으로 구조화
- 출력 예시:
```json
{
  "docId": "abc123",
  "assets": [{
    "id": "abc123_p12_table_001",
    "type": "table",
    "page": 12,
    "caption": "매출 데이터",
    "files": {"preview": "p12_table_001.png", "structured": "p12_table_001.csv"}
  }]
}
```

### 🔹 로컬 RAG 성능 전략
- Lite/Text-only 모드 (텍스트 질의 경로)  
- Vision/Table 모드는 비동기 처리 or 캐시  
- GPU 부하 제한 / 로컬 병렬 인덱싱 지원

---

## 💻 3️⃣ 플랫폼 구조
| 플랫폼 | 역할 | 특징 |
|---------|------|------|
| **PC App** | KOLA Core (Main Engine) | 완전 독립 실행형, 로컬 처리 100% |
| **Mobile App (Open)** | 연결형 뷰어 | 업로드 기능 없음, 지식 질의 전용 |
→ PC가 핵심, 폰은 연결 클라이언트 역할.

**실행형태:** Electron 기반 로컬앱 (Windows `.exe`, macOS `.app`)  
→ 내부는 웹 기술(React + Node + FastAPI)로 동작.

---

## 🧩 4️⃣ Open 버전 UX 구조 (v3 기준)

### 주요 페이지
1. **신규 지식 등록(Create Knowledge)**  
   - 지식명 입력 → 파일 업로드 → PDF/표/이미지 자산 추출  
   - 결과: `/knowledge/<지식명>/assets/*` + `DocAssetIndex.json` 생성

2. **등록된 지식 관리(Manage Knowledge)**  
   - 등록된 지식 단위 리스트 관리  
   - [파일 보기] [임베딩 시작] [삭제] 버튼  
   - 상태 배지: 대기 / 임베딩 중 / 완료 / 실패

3. **질의응답 콘솔(RAG QA)**  
   - 지식 선택 → 질의 입력 → 답변 + 근거 표시  
   - 근거 문서: 문서명, 페이지, 하이라이트  
   - 모드 배지: Full(PC) / Lite(모바일)

### 데이터 구조
```json
{
  "knowledgeId": "stablecoin",
  "title": "스테이블코인",
  "assets": [{"id":"file1.pdf","type":"document"},{"id":"table_1.csv","type":"table"}],
  "embedding": {"status":"ready","vectorCount":1245}
}
```

---

## 🧱 5️⃣ Design Lock Set (Open_v1)

| 파일명 | 역할 |
|--------|------|
| `KOLA_UI_Structure_Open_Brad_to_Ray_v2.md` | 초기 UI 구조 초안 |
| `KOLA_Design_Lock_Checklist.md` | 설계 변경 통제 기준서 |
| `KOLA_Knowledge_Unit_Schema_v1.json` | 데이터 스키마 정의 |
| `KOLA_UI_State_Machines_Open.json` | UI 상태머신 정의 |

📦 폴더: `/Design_Lock_Set_Open_v1/`  
→ 현재 **개발 기준선(BaseLine)** 으로 적용 완료됨.

---

## 🎨 6️⃣ 팀 역할 요약

| 인물 | 역할 | 담당 |
|------|------|------|
| **브래드(Brad)** | 기술 리드 | RAG 엔진, 모듈 설계, 데이터 계약, 상태머신 |
| **레이(Ray)** | UX/UI 디자이너 | 화면 플로우, 와이어프레임, 피드백 설계 |
| **브레이(Bray)** | 마케팅/유료화 전략 | 온디바이스 라이선스 기반 과금 모델 설계 |

---

## 💰 7️⃣ 유료화 구조 요약 (Bray 제안)
- **로컬 라이선스 기반 모델 (Fuse Licensing)**  
  - 클라우드 없이 PC 단위로 Pro/Ent 잠금 해제  
  - HDD 시리얼 + OS 사용자 해시 기반 암호화  
- **라이선스 파일:** `license.json`  
- **기능 제한:** 문서 수, 임베딩 용량, LLM 호출 횟수 등  
- **모듈 제안:** `@kola/license` (라이선스 검증) + `@kola/fuse` (기능 제어)

---

## 🧩 8️⃣ 주요 문서 세트
| 구분 | 파일 | 용도 |
|------|------|------|
| 사용자 여정 지도 | `KOLA_User_Journey_Open.md` | 사용자 흐름 요약 |
| 화면 플로우 다이어그램 | `KOLA_ScreenFlow_Open.png` | 시각적 이동 관계 |
| 최신 UI 기준 | `KOLA_UI_Structure_Open_Brad_to_Ray_v3.md` | 실제 화면 설계 기준 |
| 기술 기준선 | `Design_Lock_Set_Open_v1.zip` | 설계 잠금 세트 (4문서 포함) |

---

## 🚀 9️⃣ 재시작 시 지침 (새 채팅방용)
1. 이 문서(`KOLA_Project_Handover_Summary_v2.md`)를 **첫 메시지로 업로드**  
2. “이전 브래드 채팅의 연속 작업입니다.”라고 명시  
3. 이후 브래드는 이 문서 기반으로 **이전 맥락 100% 복원** 후 작업 재개

---

🟢 **요약 문장**
> “KOLA는 완전 로컬 RAG 시스템이다.  
> 현재는 Open 버전(PC 중심, 업로드 단일) 개발 단계이며,  
> Design Lock Set을 기준으로 브래드·레이·브레이가 병행 개발 중이다.”
