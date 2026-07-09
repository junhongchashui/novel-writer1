# NovelWriter · 소설 집필 도우미

<p align="center">
  <strong>웹 소설 작가를 위한 AI 기반 창작 데스크톱 애플리케이션</strong>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-blue">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-33-orange">
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6">
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey">
</p>

<p align="center">
  <a href="README.en.md">English</a> ·
  <a href="README.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.ar.md">العربية</a>
</p>

---

NovelWriter는 로컬 우선, 개인정보 보호에 중점을 둔 AI 소설 창작 도구입니다. 대형 언어 모델의 능력과 웹 소설 창작의 실제 워크플로우를 깊이 있게 통합하여, 개요 기획부터 챕터 집필, 콘텐츠 감사까지 전 과정을 보조합니다. 모든 데이터는 로컬 SQLite 데이터베이스에 저장되며, AI 호출은 사용자의 API Key로 구동되므로 창작 콘텐츠는 완전히 사용자의 통제 하에 있습니다.

## NovelWriter를 선택해야 하는 이유

- **로컬 우선**: 모든 프로젝트, 개요, 챕터, 대화 기록이 로컬 SQLite 데이터베이스에 저장되며, 인터넷 연결 없이 편집 가능하고 작품 유출 걱정이 없습니다
- **AI의 경계**: SOP 워크플로우를 통해 AI가 「계획 → 승인 → 집필 → 감사 → 승인」 절차를 강제로 따르게 하며, 주요 단계에서는 반드시 사람의 확인을 거쳐야 합니다. AI가 임의로 스토리를 진행할 수 없습니다
- **다중 공급자 지원**: OpenAI, Anthropic, DeepSeek, 通义千问 (Tongyi Qianwen), Moonshot, 智谱 GLM 등 주요 API와 호환되며 모델을 자유롭게 전환할 수 있습니다
- **문체 지문 (Style Fingerprint)**: 작품 샘플을 업로드하면 AI가 언어, 서사, 구조, 어조 특성을 분석하여 이후 창작에서 엄격하게 모방합니다. AI 특유의 느낌에서 벗어나세요
- **세 가지 창작 모드**: 기획 모드로 개요를 정리하고, 창작 모드로 직접 집필하며, SOP 모드로 표준 절차를 엄격하게 실행합니다. 필요에 따라 전환하세요
- **다국어 인터페이스**: 중국어 및 영어 이중 언어 인터페이스가 내장되어 있으며, 언어를 전환하면 AI도 해당 언어로 응답합니다

## 목차

- [핵심 기능](#핵심-기능)
- [기술 스택](#기술-스택)
- [프로젝트 구조](#프로젝트-구조)
- [빠른 시작](#빠른-시작)
- [설정 가이드](#설정-가이드)
- [사용 가이드](#사용-가이드)
- [AI 창작 시스템](#ai-창작-시스템)
- [아키텍처 설계](#아키텍처-설계)
- [개발 가이드](#개발-가이드)
- [패키징 및 빌드](#패키징-및-빌드)
- [자주 묻는 질문](#자주-묻는-질문)
- [기여 가이드](#기여-가이드)
- [로드맵](#로드맵)
- [라이선스](#라이선스)
- [감사의 말](#감사의-말)

## 핵심 기능

### 1. 프로젝트 관리

「프로젝트 > 권 > 챕터」의 3단계 구조로 소설을 구성합니다.

- **프로젝트**: 하나의 완전한 소설 작품으로, 총 글자 수, 생성 시간, 소유자를 기록합니다
- **권**: 소설의 분권으로, 사용자 정의 정렬, 이름 변경, 삭제를 지원합니다
- **챕터**: 최소 창작 단위로, 본문, 스토리 요약(synopsis), 글자 수 통계를 포함합니다
- **스토리 요약 주입**: 각 챕터의 synopsis가 자동으로 AI 컨텍스트에 주입되어, AI가 창작 시 정해진 스토리 전개를 엄격하게 따르도록 보장합니다
- **가져오기/내보내기**: txt 파일에서 챕터 일괄 가져오기를 지원하며, txt, html, epub, docx 형식으로 내보내기를 지원합니다

### 2. 개요 관리

시각적인 권-챕터 트리 구조로 드래그 앤 드롭 정렬을 지원합니다.

- 권과 챕터 생성, 이름 변경, 삭제
- 드래그 앤 드롭으로 권/챕터 순서 조정
- 챕터 병합: 여러 챕터를 하나로 병합
- 우클릭 메뉴로 빠른 작업 제공
- 개요 변경 사항이 실시간으로 AI 컨텍스트에 동기화됩니다

### 3. 리치 텍스트 편집기

TipTap 기반의 전문 집필 편집기입니다.

- 제목(H1~H6), 굵게, 기울임, 인용구, 순서 있는/없는 목록 지원
- 자동 저장(1초 디바운스), 수동 저장 불필요
- 실행 취소/다시 실행 히스토리 관리
- 실시간 글자 수 집계(총 글자 수 + 현재 챕터 글자 수)
- 커서 위치 표시(행, 열)
- 컨텍스트 메뉴 및 툴바
- 글꼴 크기 조절(12/14/16/18/20/24px)

### 4. AI 에이전트 시스템

8가지 전문 도구가 내장되어 있으며, AI가 자율적으로 호출하여 창작 작업을 완료할 수 있습니다.

| 도구 | 이름 | 기능 | 읽기 전용 | 설명 |
|------|------|------|------|------|
| `read` | 챕터 읽기 | 지정된 챕터의 전체 또는 부분 내용 읽기 | 예 | 컨텍스트 획득 |
| `write` | 챕터 쓰기 | 새 챕터 생성 또는 기존 챕터 내용 업데이트 | 아니요 | 집필 핵심 도구 |
| `edit` | 부분 편집 | 지정된 챕터에서 텍스트 찾아 바꾸기 | 아니요 | 정밀 수정 |
| `search` | 전체 텍스트 검색 | 모든 챕터에서 키워드, 캐릭터명 또는 스토리 검색 | 예 | 단서 찾기 |
| `suggest` | 집필 제안 | 스토리, 캐릭터, 문체 등 구조화된 제안 제공 | 예 | 영감 제공 |
| `outline` | 개요 관리 | 개요 구조 읽기 및 수정(권/챕터 추가, 삭제, 수정, 조회) | 아니요 | 기획 필수 |
| `plan` | 계획 제출 | 비트(beat) 단위 집필 계획을 제출하여 승인 대기 | 아니요 | SOP 전용 |
| `audit` | 콘텐츠 감사 | AI 집필 콘텐츠의 품질과 일관성을 독립적으로 감사 | 예 | SOP 전용 |

각 도구는 Zod Schema를 통해 입력을 정의하며, AI 호출을 위해 자동으로 JSON Schema로 변환됩니다. 도구는 권한 검사, 모드 활성화 제어, 동시성 안전 표시를 지원합니다.

### 5. 세 가지 창작 모드

창작 단계에 따라 AI의 작업 방식을 유연하게 전환할 수 있습니다.

#### 기획 모드(Plan)
초기 구상 단계에 적합합니다. AI는:
- 소설의 개요 구조 정리 및 설계를 도와줍니다
- 권과 챕터 구분을 기획합니다
- 스토리 라인과 전개 방향을 설계합니다
- 세계관 및 캐릭터 체계를 구축합니다
- 직접 본문을 작성하는 대신 구조화된 제안을 제공합니다

이 모드에서는 `write` 및 `edit` 도구가 비활성화되며, AI는 읽기와 기획만 수행할 수 있습니다.

#### 창작 모드(Creative)
본격적인 집필 단계에 적합합니다. AI는:
- 요청에 따라 소설 본문을 직접 작성합니다
- 기존 챕터 내용을 이어서 씁니다
- 기존 원고를 수정하고 다듬습니다
- 대화, 묘사, 서사 문단을 작성합니다
- 개요 및 캐릭터 설정에 기반하여 일관성 있게 창작합니다

이 모드에서는 AI가 모든 집필 도구를 사용할 수 있으며, 응답은 창작 콘텐츠 중심입니다.

#### SOP 워크플로우 모드
엄격한 창작 절차를 원하는 경우에 적합합니다. AI는 다음 단계를 반드시 준수해야 하며, 어떤 단계도 건너뛸 수 없습니다:

```
1. 기획 단계 → plan 도구를 호출하여 집필 계획 제출 (비트, 예상 글자 수, 개요 정합 설명 포함)
2. 승인 대기 → 사용자 승인을 받은 후에만 계속 진행; 거절 시 수정 후 재제출
3. 집필 실행 → write 도구를 사용하여 승인된 계획에 따라 비트 순서대로 엄격하게 집필
4. 감사 단계 → audit 도구를 호출, 시스템이 독립적으로 콘텐츠를 감사하고 사용자 승인을 위해 제출
5. 수정 루프 → 감사가 거절된 경우, 이슈에 따라 수정 후 다시 집필하고 다시 감사
```

**핵심 원칙**:
- plan 승인 없이 직접 write하는 것을 금지
- write 완료 후 audit을 건너뛰는 것을 금지
- 모든 집필은 챕터 synopsis 및 승인된 계획과 엄격하게 일치해야 함
- 거절 후에는 피드백에 따라 수정해야 하며, 동일한 내용을 반복 제출할 수 없음

### 6. 대화 관리

각 프로젝트는 여러 개의 독립적인 대화를 지원하며, 각각 컨텍스트를 유지합니다.

- **다중 대화**: 하나의 프로젝트 아래 여러 대화를 생성하여 각각 다른 작업(예: 개요 기획, 캐릭터 설계, 챕터 집필)에 사용할 수 있습니다
- **독립 컨텍스트**: 각 대화는 독립적인 채팅 기록을 가지며 서로 간섭하지 않습니다
- **이름 변경/삭제**: 대화 제목 변경 및 대화 삭제를 지원합니다
- **로컬 영구 저장**: 모든 대화 기록은 SQLite에 저장되며, 앱을 종료해도 손실되지 않습니다
- **토큰 예산 관리**: 모델 컨텍스트 윈도우 크기에 따라 동적으로 대화 기록을 압축하고, 오래된 tool_calls를 자동으로 제거하여 dangling 참조를 방지합니다
- **스트리밍 출력**: AI 응답이 실시간 스트리밍으로 표시되며, 중단을 지원합니다

### 7. 문체 지문

AI가 획일적인 AI 스타일이 아닌, 본인의 개인적인 집필 스타일을 모방하도록 합니다.

- **지문 생성**: 작품 샘플(txt 파일)을 업로드하면 AI가 다음 차원에서 스타일을 분석합니다:
  - **언어 특징**: 문장 구조, 문장 길이, 어휘 수준, 수사 기법, 특징적인 단어, 구두점 습관
  - **서사 특징**: 시점, 전개 속도, 장면 전환, 대화 스타일, 묘사 스타일
  - **구조 특징**: 챕터 패턴, 스토리 밀도, 서스펜스 활용, 복선 스타일
  - **어조 특징**: 전체적인 톤, 유머 스타일, 감정 표현, 분위기 조성
  - **시그니처 특징**: 말버릇, 캐릭터 언어, 도입부 스타일, 결말 스타일, 시그니처 이미지
- **지문 주입**: 지문 생성 후, AI의 시스템 프롬프트에 지문 정보가 자동으로 주입되어 엄격한 모방을 요구합니다
- **다중 지문 관리**: 여러 지문을 저장하고 그 중 하나를 현재 스타일 기준으로 활성화할 수 있습니다
- **원본 파일 해시**: 지문 원본 파일의 해시값을 기록하여 중복 분석을 방지합니다

### 8. 사용자 및 권한 시스템

완전한 RBAC 권한 체계가 내장되어 있어 개인 또는 팀 사용에 적합합니다.

- **사용자 인증**: 사용자명 + 비밀번호 로그인, 비밀번호는 bcrypt 해시로 저장, JWT 토큰 인증
- **역할 관리**: admin 및 user 역할이 사전 설정되어 있으며, 새로운 역할을 사용자 정의할 수 있습니다
- **권한 제어**: 세분화된 권한 코드(예: `user:manage`, `role:manage`), PermGuard 컴포넌트를 통해 민감한 페이지 보호
- **라우트 가드**: RouteGuard가 로그인이 필요한 모든 라우트를 보호합니다
- **데이터 격리**: 프로젝트 및 설정이 사용자별로 격리되어, 각 사용자는 자신의 작품만 접근할 수 있습니다
- **관리자 백엔드**: 관리자는 사용자 및 역할을 관리할 수 있습니다

### 9. 국제화

완전한 중국어 및 영어 이중 언어 지원.

- **인터페이스 국제화**: 모든 인터페이스 텍스트는 i18next로 관리되며, 586개 이상의 번역 키가 있습니다
- **AI 언어 동기화**: 인터페이스 언어를 전환하면 AI의 시스템 프롬프트도 해당 언어로 전환되며, AI는 선택된 언어로 응답합니다
- **선호도 영구 저장**: 언어 선택은 로컬에 저장되며, 재시작 후에도 유지됩니다
- **확장 친화적**: 새 언어 추가 시 `src/i18n/locales/` 아래에 번역 파일만 추가하면 됩니다

### 10. 데이터 보안 및 개인정보

- **완전 로컬**: 모든 데이터는 로컬 SQLite 데이터베이스에 저장되며, 어떤 서버에도 업로드되지 않습니다
- **API Key 자체 관리**: AI API Key는 로컬에 암호화되어 저장되며, AI 인터페이스 호출에만 사용됩니다
- **비밀번호 보안**: bcryptjs를 사용하여 비밀번호를 해시 저장하며, 평문을 절대 저장하지 않습니다
- **JWT 인증**: 모든 IPC 통신에는 유효한 JWT 토큰이 필요합니다
- **권한 검증**: 민감한 작업(예: 개요 수정, 챕터 작성)에는 권한 및 모드 검증이 있습니다

## 기술 스택

| 분류 | 기술 | 버전 | 용도 |
|------|------|------|------|
| **프론트엔드 프레임워크** | React | 18.3 | UI 구축 |
| **상태 관리** | Zustand | 5.0 | 경량 상태 관리 |
| **UI 컴포넌트 라이브러리** | Ant Design | 5.22 | 엔터프라이즈급 컴포넌트 |
| **아이콘 라이브러리** | @ant-design/icons | 5.5 | 아이콘 |
| **리치 텍스트 편집기** | TipTap | 2.10 | WYSIWYG 편집 |
| **드래그 앤 드롭 정렬** | @dnd-kit | 6.3 / 10.0 | 개요 드래그 |
| **라우팅** | React Router | 7.0 | 페이지 라우팅 |
| **국제화** | i18next + react-i18next | 26 / 17 | 다국어 |
| **폼 검증** | Zod | 3.25 | 도구 입력 검증 |
| **데스크톱 프레임워크** | Electron | 33.4 | 크로스 플랫폼 데스크톱 앱 |
| **데이터베이스** | better-sqlite3 | 11.7 | 로컬 SQLite |
| **AI SDK** | OpenAI SDK | 4.77 | 다중 공급자 API 호환 |
| **AI SDK** | Anthropic SDK | 0.39 | Claude 네이티브 API |
| **인증** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + 비밀번호 해시 |
| **날짜 처리** | dayjs | 1.11 | 경량 날짜 라이브러리 |
| **압축** | jszip | 3.10 | 내보내기 파일 패키징 |
| **빌드 도구** | Vite | 6.0 | 프론트엔드 빌드 |
| **패키징 도구** | electron-builder | 25.1 | 애플리케이션 패키징 |
| **타입 시스템** | TypeScript | 5.9 | 타입 안전성 |
| **코드 컨벤션** | ESLint + Prettier | 9 / 3.4 | 코드 스타일 |
| **테스트 프레임워크** | Vitest + Testing Library | 2.1 / 16.1 | 단위 테스트 |

## 프로젝트 구조

```
novel-writer/
├── electron/                          # Electron 메인 프로세스
│   ├── auth/                          # 인증 모듈
│   │   ├── jwt.ts                     # JWT 발급 및 검증
│   │   ├── password.ts                # 비밀번호 해시 및 검증
│   │   ├── permissions.ts             # 권한 정의
│   │   └── session.ts                 # 세션 관리
│   ├── database/                      # 데이터베이스 모듈
│   │   ├── repositories/              # 데이터 액세스 계층
│   │   │   ├── chapterRepo.ts         # 챕터 데이터 액세스
│   │   │   ├── chatRepo.ts            # 채팅 기록 데이터 액세스
│   │   │   ├── conversationRepo.ts    # 대화 데이터 액세스
│   │   │   ├── fingerprintRepo.ts     # 문체 지문 데이터 액세스
│   │   │   ├── projectRepo.ts         # 프로젝트 데이터 액세스
│   │   │   ├── roleRepo.ts            # 역할 데이터 액세스
│   │   │   ├── settingsRepo.ts        # 설정 데이터 액세스
│   │   │   └── userRepo.ts            # 사용자 데이터 액세스
│   │   ├── db.ts                      # 데이터베이스 초기화 및 마이그레이션
│   │   └── seed.ts                    # 시드 데이터(기본 admin 사용자, 역할, 권한)
│   ├── ipc/                           # IPC 통신 처리
│   │   ├── authHandlers.ts            # 인증 관련 IPC
│   │   ├── chatHandlers.ts            # 채팅 관련 IPC
│   │   ├── dialogHandlers.ts          # 시스템 대화상자 IPC
│   │   ├── fileHandlers.ts            # 파일 가져오기/내보내기 IPC
│   │   ├── fingerprintHandlers.ts     # 문체 지문 IPC
│   │   ├── projectHandlers.ts         # 프로젝트 관리 IPC
│   │   ├── roleHandlers.ts            # 역할 관리 IPC
│   │   └── userHandlers.ts            # 사용자 관리 IPC
│   ├── main.ts                        # 메인 프로세스 진입점
│   └── preload.ts                     # 프리로드 스크립트(안전한 API 노출)
├── src/                               # 렌더러 프로세스 소스 코드
│   ├── components/                    # 공통 컴포넌트
│   │   ├── auth/                      # 인증 컴포넌트
│   │   │   ├── PermGuard.tsx          # 권한 가드
│   │   │   └── RouteGuard.tsx         # 라우트 가드
│   │   ├── chat/                      # 채팅 컴포넌트
│   │   │   ├── ApprovalCard.tsx       # 승인 카드(SOP 승인)
│   │   │   ├── ChatInput.tsx          # 채팅 입력창
│   │   │   ├── ConversationList.tsx   # 대화 목록
│   │   │   ├── MessageBubble.tsx      # 메시지 버블
│   │   │   ├── MessageList.tsx        # 메시지 목록
│   │   │   ├── SimpleMarkdown.tsx     # 마크다운 렌더링
│   │   │   ├── StreamingText.tsx      # 스트리밍 텍스트
│   │   │   ├── ThoughtBlock.tsx       # 사고 블록 표시
│   │   │   └── ToolCallCard.tsx       # 도구 호출 표시
│   │   ├── common/                    # 공용 컴포넌트
│   │   │   ├── ConfirmDialog.tsx      # 확인 대화상자
│   │   │   ├── ErrorBoundary.tsx      # 오류 경계
│   │   │   ├── ModeSwitch.tsx         # 모드 전환기
│   │   │   ├── SearchBar.tsx          # 검색창
│   │   │   └── WordCount.tsx          # 글자 수 집계
│   │   ├── editor/                    # 편집기 컴포넌트
│   │   │   ├── EditorContextMenu.tsx  # 컨텍스트 메뉴
│   │   │   ├── EditorToolbar.tsx      # 툴바
│   │   │   ├── StatusBar.tsx          # 상태 표시줄
│   │   │   └── TipTapEditor.tsx       # TipTap 편집기 래퍼
│   │   ├── outline/                   # 개요 컴포넌트
│   │   │   ├── ChapterNode.tsx        # 챕터 노드
│   │   │   ├── OutlineContextMenu.tsx # 개요 컨텍스트 메뉴
│   │   │   └── VolumeNode.tsx         # 권 노드
│   │   ├── project/                   # 프로젝트 컴포넌트
│   │   │   ├── CreateDialog.tsx       # 프로젝트 생성 대화상자
│   │   │   ├── ImportDialog.tsx       # 프로젝트 가져오기 대화상자
│   │   │   └── ProjectCard.tsx        # 프로젝트 카드
│   │   └── settings/                  # 설정 컴포넌트
│   │       ├── FingerprintManager.tsx # 문체 지문 관리
│   │       ├── ProviderForm.tsx       # AI 공급자 폼
│   │       └── ProviderList.tsx       # 공급자 목록
│   ├── consts/                        # 상수 정의
│   │   ├── auditPrompts.ts            # 감사 프롬프트
│   │   ├── fingerprintPrompts.ts      # 지문 분석 프롬프트
│   │   ├── modelRegistry.ts           # 모델 레지스트리(컨텍스트 윈도우 매핑)
│   │   ├── modes.ts                   # 창작 모드 설정
│   │   ├── product.ts                 # 제품 정보 및 기본 설정
│   │   └── prompts.ts                 # 시스템 프롬프트 빌더
│   ├── hooks/                         # 사용자 정의 훅
│   │   ├── useAgent.ts                # AI 에이전트 호출
│   │   ├── useAutoSave.ts             # 자동 저장
│   │   ├── useDragSort.ts             # 드래그 정렬
│   │   ├── useKeyboard.ts             # 키보드 단축키
│   │   ├── useSearch.ts               # 검색
│   │   ├── useStreamOutput.ts         # 스트리밍 출력
│   │   └── useUndoRedo.ts             # 실행 취소/다시 실행
│   ├── i18n/                          # 국제화
│   │   ├── locales/
│   │   │   ├── en.json                # 영어 번역
│   │   │   └── zh.json                # 중국어 번역
│   │   └── index.ts                   # i18n 초기화
│   ├── panels/                        # 패널 컴포넌트
│   │   ├── ChatPanel.tsx              # 채팅 패널
│   │   ├── EditorPanel.tsx            # 편집기 패널
│   │   ├── OutlinePanel.tsx           # 개요 패널
│   │   └── TopBar.tsx                 # 상단 바
│   ├── screens/                       # 페이지
│   │   ├── admin/                     # 관리자 백엔드
│   │   │   ├── RoleManagement.tsx     # 역할 관리
│   │   │   └── UserManagement.tsx     # 사용자 관리
│   │   ├── Launcher.tsx               # 런처 페이지(프로젝트 목록)
│   │   ├── Login.tsx                  # 로그인 페이지
│   │   ├── Settings.tsx               # 설정 페이지
│   │   └── Workspace.tsx              # 작업 공간(메인 창작 인터페이스)
│   ├── services/                      # 비즈니스 서비스
│   │   ├── agent/                     # AI 에이전트 코어
│   │   │   ├── QueryEngine.ts         # 쿼리 엔진(AI 호출 래퍼)
│   │   │   ├── approvalManager.ts     # 승인 관리자(SOP 흐름 제어)
│   │   │   ├── contextManager.ts      # 컨텍스트 관리자
│   │   │   ├── modeManager.ts         # 모드 관리자
│   │   │   ├── runAgent.ts            # 에이전트 실행 루프
│   │   │   └── tokenBudget.ts         # 토큰 예산 관리
│   │   ├── api/                       # API 클라이언트
│   │   │   ├── client.ts              # API 클라이언트 래퍼
│   │   │   ├── retry.ts               # 재시도 메커니즘
│   │   │   └── streaming.ts           # 스트리밍 응답 처리
│   │   ├── compact/                   # 대화 압축
│   │   │   └── autoCompact.ts         # 대화 기록 자동 압축
│   │   ├── editor/                    # 편집기 서비스
│   │   │   ├── autoSave.ts            # 자동 저장
│   │   │   ├── historyManager.ts      # 히스토리 관리자
│   │   │   ├── index.ts               # 인덱스
│   │   │   └── searchService.ts       # 검색 서비스
│   │   ├── file/                      # 파일 서비스
│   │   │   ├── exportService.ts       # 내보내기 서비스
│   │   │   └── importService.ts       # 가져오기 서비스
│   │   ├── fingerprint/               # 문체 지문 서비스
│   │   │   ├── analyzer.ts            # 지문 분석
│   │   │   └── textSampler.ts         # 텍스트 샘플링
│   │   └── mockApi.ts                 # 모의 API(개발용)
│   ├── stores/                        # Zustand 상태
│   │   ├── authStore.ts               # 인증 상태
│   │   ├── chatStore.ts               # 채팅 상태
│   │   ├── editorStore.ts             # 편집기 상태
│   │   ├── fingerprintStore.ts        # 지문 상태
│   │   ├── projectStore.ts            # 프로젝트 상태
│   │   └── settingsStore.ts           # 설정 상태
│   ├── tools/                         # AI 도구
│   │   ├── AuditTool.ts               # 감사 도구
│   │   ├── EditTool.ts                # 편집 도구
│   │   ├── OutlineTool.ts             # 개요 도구
│   │   ├── PlanTool.ts                # 계획 도구
│   │   ├── ReadTool.ts                # 읽기 도구
│   │   ├── SearchTool.ts              # 검색 도구
│   │   ├── SuggestionTool.ts          # 제안 도구
│   │   ├── Tool.ts                    # 도구 베이스 클래스 및 레지스트리
│   │   ├── WriteTool.ts               # 쓰기 도구
│   │   └── toolConfig.ts              # 도구 설정
│   ├── types/                         # TypeScript 타입
│   │   ├── agent.ts                   # 에이전트 타입
│   │   ├── fingerprint.ts             # 지문 타입
│   │   ├── global.d.ts                # 전역 선언
│   │   ├── message.ts                 # 메시지 타입
│   │   ├── project.ts                 # 프로젝트 타입
│   │   └── tool.ts                    # 도구 타입
│   ├── utils/                         # 유틸리티 함수
│   │   ├── debounce.ts                # 디바운스
│   │   ├── errors.ts                  # 오류 처리
│   │   ├── format.ts                  # 포맷팅
│   │   ├── markdownToHtml.ts          # 마크다운 → HTML 변환
│   │   ├── tokenCount.ts              # 토큰 카운트
│   │   └── zodToJsonSchema.ts         # Zod → JSON Schema 변환
│   ├── App.tsx                        # 앱 루트 컴포넌트(라우트 설정)
│   └── main.tsx                       # 렌더러 프로세스 진입점
├── electron-builder.yml               # 패키징 설정
├── package.json                       # 의존성 및 스크립트
├── tsconfig.json                      # TypeScript 설정
├── tsconfig.electron.json             # Electron TypeScript 설정
└── vite.config.ts                     # Vite 설정
```

## 빠른 시작

### 환경 요구 사항

| 소프트웨어 | 최소 버전 | 설명 |
|------|----------|------|
| Node.js | 18+ | 20 LTS 권장 |
| npm / pnpm | npm 9+ / pnpm 8+ | pnpm 사용 권장 |
| Git | 2.20+ | 버전 관리 |

### 설치

```bash
# 저장소 클론
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# 의존성 설치(pnpm 권장)
pnpm install
# 또는 npm 사용
npm install
```

> **참고**: `better-sqlite3`는 네이티브 모듈이므로, 설치 시 Node.js 버전에 맞게 컴파일해야 합니다. 네이티브 모듈 로딩 오류가 발생하면 `npx electron-rebuild`를 실행하여 다시 컴파일하세요.

### 개발 환경 시작

NovelWriter는 두 개의 프로세스를 동시에 시작해야 합니다:

```bash
# 터미널 1: Vite 개발 서버 시작(프론트엔드 HMR)
pnpm dev

# 터미널 2: Electron 메인 프로세스 시작
pnpm dev:electron
```

Vite 서버는 기본적으로 `http://localhost:5173`에서 실행되며, Electron 창이 자동으로 해당 주소를 로드합니다. 프론트엔드 코드 수정 시 핫 리로드가 트리거되며, Electron 코드 수정 시 `dev:electron`을 다시 시작해야 합니다.

### 최초 사용

1. 앱 실행 후 로그인 페이지가 표시됩니다
2. 기본 관리자 계정:
   - 사용자명: `admin`
   - 비밀번호: `admin123`
3. 로그인 후 런처 페이지로 이동하여 「새 프로젝트」를 클릭해 첫 소설을 생성하세요
4. 작업 공간 진입 후, 먼저 「설정」에서 AI API Key를 구성하세요
5. 구성 완료 후 AI와 대화하며 창작을 시작할 수 있습니다

## 설정 가이드

### AI 공급자 설정

「설정 > AI 공급자」에서 API를 구성합니다. NovelWriter는 OpenAI API 형식과 호환되며, 다음 공급자를 지원합니다:

| 공급자 | Base URL | 권장 모델 |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| 通义千问 (Tongyi Qianwen) | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| 智谱 GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| 로컬 모델 | `http://localhost:11434/v1` | 임의의 로컬 배포 모델 |

**설정 단계**:
1. 「설정 > AI 공급자」로 이동
2. 「공급자 추가」 클릭
3. 이름, Base URL, API Key 입력
4. 기본 모델 선택
5. 저장 후 대화에서 사용 가능

### 내장 모델 컨텍스트 윈도우

NovelWriter는 주요 모델의 컨텍스트 윈도우 매핑을 내장하여 대화 기록 길이를 자동으로 관리합니다:

| 모델 | 컨텍스트 윈도우 | 최대 출력 |
|------|-----------|----------|
| gpt-4o | 128,000 | 16,384 |
| gpt-4-turbo | 128,000 | 4,096 |
| gpt-4 | 8,192 | 4,096 |
| gpt-3.5 | 16,385 | 4,096 |
| claude-3-5-sonnet | 200,000 | 8,192 |
| claude-3-opus | 200,000 | 4,096 |
| claude-3-haiku | 200,000 | 4,096 |
| deepseek | 64,000 | 8,192 |
| qwen | 32,000 | 8,192 |
| moonshot | 128,000 | 8,192 |
| glm-4 | 128,000 | 4,096 |
| glm-5 | 128,000 | 8,192 |

식별되지 않은 모델은 기본적으로 8,192 컨텍스트 윈도우를 사용합니다.

### 창작 선호도

「설정 > 창작 선호도」에서 집필 선호도를 구성하면, AI 시스템 프롬프트에 주입됩니다:

- **작품 유형**(genre): 선협(玄幻), 도시(都市), SF(科幻) 등
- **집필 스타일**(style): 담백함, 섬세함, 유머 등
- **서사 인칭**(person): 1인칭 / 3인칭
- **어조 톤**(tone): 가벼움, 무거움, 열혈 등
- **대상 독자**(target_audience)
- **챕터 길이**(chapter_length)
- **사용자 정의 요구 사항**(custom_instructions): 추가적인 창작 요구 사항

### 언어 설정

「설정 > 일반 > 언어」에서 인터페이스 언어를 전환합니다:

- **中文**(기본값): 인터페이스 및 AI 응답 모두 중국어 사용
- **English**: 인터페이스 및 AI 응답 모두 영어 사용

언어 선택은 영구 저장되며, 재시작 후에도 유지됩니다.

## 사용 가이드

### 첫 소설 만들기

1. **새 프로젝트**: 런처 페이지에서 「새 프로젝트」를 클릭하고 소설 이름을 입력하세요
2. **권/챕터 기획**: 작업 공간 진입 후, 왼쪽 개요 패널에서:
   - 프로젝트명 우클릭 → 「새 권」
   - 권 이름 우클릭 → 「새 챕터」
   - 드래그하여 순서 조정
3. **스토리 요약 작성**: 챕터 선택 후, 챕터 설정에서 synopsis를 입력하세요. 이 요약은 AI 컨텍스트에 주입되어 AI 창작이 스토리 설계를 따르도록 보장합니다
4. **집필 시작**: 중앙 편집기 영역에서 직접 집필하거나, 오른쪽 AI 도우미를 활용하세요

### AI와 함께하는 공동 창작

#### 기본 대화

오른쪽 채팅 패널에서 요청을 입력하세요. 예:
- 「이 챕터의 다음 장면을 이어 써 줘. 주인공이 곧 비경에 진입할 거야」
- 「현재 각 스토리 라인의 진행 상황을 분석해 줘」
- 「이 캐릭터의 성격 설정에 모순이 있지 않아?」

AI는 현재 챕터 내용, 개요, 스토리 요약 등의 컨텍스트를 기반으로 응답합니다.

#### 도구 호출 사용

AI는 도구 호출 여부를 자율적으로 판단합니다. 대화에서 도구 호출 과정을 확인할 수 있습니다:
- **Thought**: AI의 사고 과정
- **Tool Call**: 도구 호출 상세 정보(도구명, 매개변수, 결과)
- **Message**: AI의 최종 응답

#### 창작 모드 전환

상단 바에서 모드 전환기를 클릭합니다:
- **기획 모드**: AI가 개요 정리, 스토리 설계를 도와줍니다
- **창작 모드**: AI가 직접 본문을 집필합니다
- **SOP 모드**: 엄격한 「계획→승인→집필→감사→승인」 절차를 실행합니다

### SOP 워크플로우 상세

SOP 모드는 NovelWriter의 핵심 특징으로, AI가 통제 불능이 되지 않도록 보장합니다:

1. **계획 제출**: AI에게 무엇을 쓰고 싶은지 알려주면, AI가 `plan` 도구를 호출하여 구조화된 집필 계획을 제출합니다(비트, 예상 글자 수, 개요 정합 설명 포함)
2. **계획 승인**: 채팅 인터페이스에 승인 카드가 표시되며, 다음이 가능합니다:
   - **승인**: AI가 계획에 따라 집필을 시작합니다
   - **거절**: 피드백을 입력하면 AI가 계획을 수정한 후 다시 제출합니다
3. **집필 실행**: 승인 후 AI가 `write` 도구를 사용하여 비트 순서대로 집필합니다
4. **콘텐츠 감사**: 집필 완료 후 AI가 자동으로 `audit` 도구를 호출하며, 시스템이 독립적으로 콘텐츠 품질과 일관성을 감사하고 점수와 이슈를 제공합니다
5. **결과 승인**: 감사 결과를 다시 승인합니다:
   - **승인**: 이번 창작 완료
   - **거절**: AI가 이슈에 따라 수정 후 다시 집필하고 다시 감사합니다

### 대화 관리

- **새 대화**: 채팅 패널 상단의 「+」를 클릭하여 다른 작업을 위한 독립 대화를 생성합니다
- **대화 전환**: 대화 목록에서 대화 항목을 클릭합니다
- **이름 변경**: 대화 우클릭 → 이름 변경
- **삭제**: 대화 우클릭 → 삭제(대화 기록도 함께 삭제됩니다)
- **영구 저장**: 모든 대화가 로컬 데이터베이스에 자동 저장됩니다

### 문체 지문

AI가 당신의 집필 스타일을 모방하도록 설정합니다:

1. 작품 샘플을 준비하세요(txt 파일, 5000자 이상 권장)
2. 「설정 > 문체 지문」으로 이동
3. 「지문 추가」 클릭 → 샘플 파일 업로드
4. AI가 샘플을 분석하여 구조화된 스타일 지문을 생성합니다
5. 지문을 활성화하면 이후 모든 AI 창작이 해당 스타일을 엄격하게 모방합니다

### 가져오기/내보내기

#### 가져오기
- txt 형식 지원
- 하나의 txt 파일에 여러 챕터 포함 가능(빈 줄 또는 특정 구분자로 분할)
- 런처 페이지 또는 프로젝트 내에서 「가져오기」 클릭

#### 내보내기
- **txt**: 순수 텍스트, 투고에 적합
- **html**: 스타일이 적용된 웹 페이지, 미리보기에 적합
- **epub**: 전자책 형식, 리더기에 적합
- **docx**: Word 문서, 편집에 적합

## AI 창작 시스템

### 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                        사용자 입력                            │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   컨텍스트 관리자 (Context Manager)            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ 챕터 컨텍스트 │ │ 개요 컨텍스트 │ │ 문체 지문 / 선호도   │   │
│  │ (synopsis 포함)│ │ (권/챕터 구조)│ │ (Style Fingerprint)│   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  시스템 프롬프트 빌더                          │
│   기본 페르소나 + 창작 선호도 + 모드 지침 + 문체 지문 + 언어 지침 │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    쿼리 엔진 (Query Engine)                    │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ 모드 필터  │  │ 도구 레지스트리 │  │ 토큰 예산 관리     │    │
│  │ (8개 도구) │  │ (Zod Schema) │  │ (동적 기록 압축)   │    │
│  └──────────┘  └──────────────┘  └────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              AI 모델 (OpenAI / Anthropic / ...)              │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  에이전트 루프 (Agent Loop):                          │   │
│  │  while (완료되지 않음):                                │   │
│  │    response = model.chat(messages, tools)             │   │
│  │    if response.has_tool_calls:                        │   │
│  │      for tool_call in response.tool_calls:            │   │
│  │        result = toolRegistry.execute(tool_call)       │   │
│  │        messages.append(tool_result)                   │   │
│  │    else:                                              │   │
│  │      완료                                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  승인 관리자 (SOP)                            │
│                                                              │
│  plan 제출 → 사용자 승인 → write 실행 → audit 감사 → 사용자 승인 │
│                                                              │
│  어떤 단계든 거절 → 수정 → 재실행                              │
└─────────────────────────────────────────────────────────────┘
```

### 컨텍스트 구축

AI의 컨텍스트는 다음 부분으로 구성됩니다(주입 순서대로):

1. **기본 페르소나**: AI를 전문 소설 창작 도우미로 정의
2. **창작 선호도**: 작품 유형, 집필 스타일, 서사 인칭, 어조 톤 등
3. **모드 지침**: 현재 모드(plan/creative/sop)에 따라 해당 행동 제약 조건 주입
4. **문체 지문**(활성화된 경우): 상세한 언어, 서사, 구조, 어조, 시그니처 특징
5. **챕터 컨텍스트**: 현재 챕터의 내용과 synopsis
6. **개요 컨텍스트**: 현재 권 및 인접 권의 챕터 구조
7. **대화 기록**: 토큰 예산 관리로 압축된 기록 메시지
8. **언어 지침**: AI가 해당 언어로 응답하도록 요구

### 토큰 예산 관리

다양한 모델의 컨텍스트 윈도우는 큰 차이가 있습니다(8K ~ 200K). NovelWriter는:

1. 현재 모델에 따라 컨텍스트 윈도우 크기를 조회합니다
2. 출력 토큰 공간을 예약합니다
3. 시스템 프롬프트 + 도구 정의의 토큰 점유를 추정합니다
4. 사용 가능한 대화 기록 토큰 예산을 동적으로 계산합니다
5. 기록이 예산을 초과할 경우 자동 압축:
   - 최근 여러 라운드의 완전한 대화를 유지
   - 더 오래된 대화를 요약으로 압축
   - **중요**: 압축 시 assistant 메시지의 `tool_calls`를 제거하여, dangling tool_call_id로 인한 API 400 오류를 방지

## 아키텍처 설계

### 전체 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                      Electron 애플리케이션                    │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │   메인 프로세스 (Main) │◄─────────►│ 렌더러 프로세스 (Renderer)│  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  SQLite DB     │  │           │  │  React UI    │  │  │
│  │  │  (better-      │  │           │  │  (Ant Design)│  │  │
│  │  │   sqlite3)     │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  인증 모듈      │  │           │  │  Zustand     │  │  │
│  │  │  (JWT+bcrypt)  │  │           │  │  Store       │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  파일 시스템    │  │           │  │  AI Agent    │  │  │
│  │  │  (가져오기/내보내기)│           │  │  Services    │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Preload 스크립트│  │           │  │  TipTap      │  │  │
│  │  │  (안전 API 브릿지)│  │           │  │  Editor      │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │    AI 공급자 API (OpenAI / Anthropic / ...)           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 데이터베이스 스키마

NovelWriter는 SQLite를 사용하여 모든 데이터를 저장하며, WAL 모드를 활성화하여 동시성 성능을 향상시킵니다. 데이터베이스 파일은 사용자 데이터 디렉터리 아래에 위치합니다(`novel-writer.db`).

```sql
-- 인증 관련
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- 창작 관련
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- 대화 관련
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- 설정 및 지문
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

데이터베이스는 버전 관리 마이그레이션을 지원하며(현재 버전 5), 앱 업그레이드 시 자동으로 마이그레이션 스크립트가 실행됩니다.

### 보안 설계

- **IPC 인증**: 모든 민감한 IPC 핸들러는 `requireAuth`를 호출하여 JWT 토큰을 검증합니다
- **Preload 격리**: 렌더러 프로세스는 preload 스크립트가 노출한 제한된 API를 통해 메인 프로세스 기능에 접근하며, Node.js API에 직접 접근할 수 없습니다
- **비밀번호 해시**: bcryptjs(salt rounds 10)를 사용하여 비밀번호를 저장합니다
- **JWT 토큰**: 로그인 후 JWT를 발급하고 렌더러 프로세스 메모리에 저장하며, 매 IPC 호출 시 자동으로 포함됩니다
- **권한 검증**: 민감한 작업은 PermGuard 컴포넌트와 백엔드 권한 코드로 이중 검증됩니다
- **데이터 격리**: 프로젝트와 설정은 user_id로 격리됩니다

## 개발 가이드

### 코드 컨벤션

- **TypeScript 엄격 모드**: 모든 코드는 `tsc --noEmit` 타입 검사를 통과해야 합니다
- **ESLint**: `pnpm lint`를 실행하여 코드 스타일을 검사합니다
- **Prettier**: 코드 포맷팅(3.4)
- **네이밍 규칙**:
  - 컴포넌트 파일: PascalCase (예: `ChatPanel.tsx`)
  - 유틸리티 파일: camelCase (예: `authStore.ts`)
  - 타입 파일: camelCase 또는 전체 대문자 (예: `tool.ts`, `global.d.ts`)
  - 상수: UPPER_SNAKE_CASE (예: `MAX_CHAT_ROUNDS`)

### 새 AI 도구 추가

1. `src/tools/` 아래에 새 도구 파일을 만들고 `NovelTool` 인터페이스를 구현합니다:

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // 입력 매개변수 정의
  target: z.string().describe('작업 대상'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['나의 도구']; // AI가 별칭을 통해 호출 가능
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // 도구 로직 구현
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // 모드에 따라 활성화 여부 결정
    return context.mode !== 'plan';
  }

  isReadOnly(): boolean {
    return false;
  }

  isConcurrencySafe(): boolean {
    return false;
  }
}
```

2. `src/tools/toolConfig.ts`에 도구를 등록합니다

3. `src/i18n/locales/zh.json` 및 `en.json`에 번역 키를 추가합니다

4. `src/consts/prompts.ts`에서 사용 가능한 도구 목록을 업데이트합니다(필요한 경우)

### 번역 키 추가

```json
// zh.json
{
  "tools": {
    "myToolDesc": "我的工具的描述"
  }
}

// en.json
{
  "tools": {
    "myToolDesc": "Description of my tool"
  }
}
```

**번역 사용**:
- React 컴포넌트 내에서: `const { t } = useTranslation(); t('tools.myToolDesc')`
- .ts 파일 내에서: `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### 데이터베이스 마이그레이션

데이터베이스 구조를 수정해야 하는 경우, `electron/database/db.ts`의 `initDatabase` 함수에 마이그레이션 로직을 추가합니다:

```typescript
if (currentVersion < 6) {
  // 새 열 또는 새 테이블 추가
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

`TARGET_VERSION` 상수도 함께 업데이트해야 합니다.

### 테스트

```bash
# 테스트 실행
pnpm test

# 감시 모드
pnpm test:watch
```

테스트는 Vitest + React Testing Library를 사용합니다.

## 패키징 및 빌드

### 빌드 명령어

```bash
# 전체 빌드(타입 검사 + Vite 빌드 + electron-builder 패키징)
pnpm build

# Electron 메인 프로세스만 빌드
pnpm build:electron

# 타입 검사만 실행
pnpm typecheck
```

### 빌드 대상

`electron-builder.yml`에 구성된 빌드 대상:

| 플랫폼 | 대상 | 산출물 |
|------|------|------|
| Windows | NSIS | `.exe` 설치 프로그램 |
| macOS | DMG | `.dmg` 이미지 |
| Linux | AppImage | `.AppImage` 실행 파일 |

빌드 산출물은 `release/` 디렉터리로 출력됩니다.

### 크로스 플랫폼 주의 사항

- **better-sqlite3**: 네이티브 모듈로, 크로스 플랫폼 빌드 시 대상 플랫폼에 맞게 다시 컴파일해야 합니다. CI/CD에서는 `electron-builder`의 `--x64` 및 `--arm64` 매개변수를 사용하여 아키텍처별로 빌드하는 것을 권장합니다
- **macOS 서명**: macOS 사용자에게 배포하려면 Apple Developer 인증서로 서명 및 공증이 필요합니다
- **Windows 코드 서명**: SmartScreen 경고를 피하기 위해 코드 서명 인증서 사용을 권장합니다
- **아이콘**: `resources/` 디렉터리 아래에 `icon.ico`(Windows), `icon.icns`(macOS), `icon.png`(Linux)가 필요합니다

## 자주 묻는 질문

### Q: 시작 시 better-sqlite3 로딩 실패 오류가 발생합니다?

**A**: better-sqlite3는 네이티브 모듈로, 현재 Electron 버전에 맞게 다시 컴파일해야 합니다. 다음을 실행하세요:

```bash
npx electron-rebuild -f -w better-sqlite3
```

그런 다음 개발 환경을 다시 시작하세요.

### Q: AI 호출 시 400 오류 'tool_calls must be followed by tool messages'가 발생합니다?

**A**: 이는 대화 기록 압축 시 tool_calls가 올바르게 처리되지 않아 발생합니다. NovelWriter는 `autoCompact.ts`에서 이 문제를 이미 수정했습니다——압축 시 assistant 메시지의 tool_calls가 제거됩니다. 이 오류가 발생하면 최신 버전을 사용 중인지 확인하세요.

### Q: 언어를 전환했는데도 AI가 계속 중국어로 응답합니다?

**A**: NovelWriter의 언어 전환은 AI 시스템 프롬프트를 함께 업데이트합니다. AI가 여전히 이전 언어로 응답하는 경우:
1. 설정에서 언어가 전환되었는지 확인하세요
2. 새 대화를 생성하세요(기존 대화의 시스템 프롬프트는 자동으로 업데이트되지 않습니다)
3. 새 대화에서 AI와 소통하세요

### Q: 로컬에 배포된 모델은 어떻게 사용하나요?

**A**: NovelWriter는 OpenAI API 형식과 호환됩니다. Ollama, vLLM, LM Studio 등 로컬 추론 프레임워크를 사용하는 경우:
1. 「설정 > AI 공급자」에서 새 공급자 추가
2. Base URL에 로컬 서비스 주소 입력(예: `http://localhost:11434/v1`)
3. API Key는 임의의 값을 입력할 수 있습니다
4. 모델명에 로컬에 배포된 모델 이름을 입력하세요

### Q: 데이터는 어디에 저장되나요?

**A**: 모든 데이터는 Electron의 사용자 데이터 디렉터리 아래에 저장됩니다:
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### Q: 데이터를 어떻게 백업하나요?

**A**: 위 경로의 `novel-writer.db` 파일을 복사하면 됩니다. 데이터베이스는 WAL 모드를 사용하므로, `-wal` 및 `-shm` 파일이 있으면 함께 복사하는 것을 권장합니다. 또는 앱 내 내보내기 기능을 사용하여 프로젝트 콘텐츠를 내보낼 수 있습니다.

## 기여 가이드

NovelWriter에 코드 기여를 환영합니다! 다음 절차를 따라주세요:

1. 본 저장소를 **Fork** 하세요
2. 기능 브랜치를 생성하세요: `git checkout -b feature/your-feature`
3. 변경 사항을 커밋하세요: `git commit -m 'feat: add your feature'`
   - 커밋 메시지 형식: `<type>: <description>`
   - type 옵션: `feat`(새 기능), `fix`(버그 수정), `docs`(문서화), `refactor`(리팩터링), `test`(테스트), `chore`(기타)
4. 브랜치를 푸시하세요: `git push origin feature/your-feature`
5. Pull Request를 제출하세요

### 기여 전 체크리스트

- [ ] `pnpm typecheck` 타입 검사 통과
- [ ] `pnpm lint` ESLint 검사 통과
- [ ] 새 기능에 해당 테스트 추가
- [ ] 새로 추가된 인터페이스 텍스트에 중문 및 영문 번역 추가
- [ ] 커밋 메시지가 Conventional Commits 규격을 준수

### 행동 강령

친절하고 존중하는 태도로 소통해 주세요. 모든 기여자에게 친근한 환경을 제공하기 위해 노력하고 있습니다.

## 로드맵

- [ ] 더 많은 내보내기 형식(Markdown, PDF)
- [ ] 캐릭터 관리 모듈(챕터와 독립된 캐릭터 설정 패널)
- [ ] 세계관 설정 패널
- [ ] 다중 프로젝트 검색
- [ ] 창작 데이터 분석(일일 글자 수, 창작 히트맵)
- [ ] 플러그인 시스템
- [ ] 클라우드 동기화(선택 사항, 종단 간 암호화)
- [ ] 더 많은 언어 지원(일본어, 한국어)

## 라이선스

본 프로젝트는 [MIT 라이선스](LICENSE)에 따라 오픈소스로 제공됩니다. 본 프로젝트의 코드를 자유롭게 사용, 수정, 배포할 수 있습니다.

## 감사의 말

NovelWriter는 다음 오픈소스 프로젝트의 도움으로 탄생했습니다:

- [Electron](https://www.electronjs.org/) — 크로스 플랫폼 데스크톱 앱 프레임워크
- [React](https://react.dev/) — UI 프레임워크
- [Ant Design](https://ant.design/) — 엔터프라이즈급 UI 컴포넌트 라이브러리
- [TipTap](https://tiptap.dev/) — 리치 텍스트 편집기
- [Zustand](https://github.com/pmndrs/zustand) — 경량 상태 관리
- [i18next](https://www.i18next.com/) — 국제화 프레임워크
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — SQLite3 바인딩
- [OpenAI Node SDK](https://github.com/openai/openai-node) — AI API 클라이언트
- [Vite](https://vitejs.dev/) — 차세대 프론트엔드 빌드 도구
- [Zod](https://zod.dev/) — TypeScript 우선 스키마 검증

웹 소설 창작 도구 생태계에 기여한 모든 개발자와 창작자에게 감사드립니다.

---

<p align="center">
  NovelWriter가 당신의 창작에 도움이 되었다면, 프로젝트에 ⭐ Star를 눌러주세요
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
