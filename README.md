# MOHAJI 📚

> AI 응답 대기 시간에 CS 지식을 공부하는 데스크톱 오버레이.

Claude Code에 질문을 던진 순간 화면 우측 하단에 작은 창이 떠서 CS 지식 카드와 객관식 문제를 보여줍니다. 답변이 끝나도 창은 그대로 남아있어 계속 공부할 수 있습니다. 휴대폰 대신 컴퓨터 화면에 머무르게 하는 게 목표입니다.

## 주요 기능

- **자동 팝업**: Claude Code의 `UserPromptSubmit` 훅으로 자동 노출 (닫기는 트레이 아이콘 / ESC / 창의 X 버튼)
- **CS 컨텐츠**: 자료구조 · 알고리즘 · 운영체제 · 네트워크 · 데이터베이스 5개 카테고리 (각 6 지식 / 5 문제)
- **틀린 문제 정리함**: 틀린 문제만 모아서 다시 풀 수 있음
- **카테고리 선택**: 보기 싫은 주제는 끄기
- **라이트/다크 테마**

## 기술 스택

Electron · React 18 · TypeScript · Vite · electron-builder

## 빠르게 시작 (개발자용 — 직접 빌드)

요구 사항: Node.js 18 이상, npm

```bash
git clone <YOUR_REPO_URL> mohaji
cd mohaji
npm install
npm start
```

`npm start`는 Vite dev 서버와 Electron을 동시에 띄웁니다. 우측 하단에 창이 나타나면 OK.

## 일반 사용자용 설치 (배포 빌드)

GitHub Releases에서 본인 OS에 맞는 인스톨러 다운로드:
- Windows: `MOHAJI-Setup-x.x.x.exe` (NSIS 인스톨러) 또는 `MOHAJI-x.x.x.exe` (포터블)

설치 후 시작 메뉴/시스템 트레이에서 MOHAJI 실행.

## Claude Code 훅 등록 (자동 팝업의 핵심)

MOHAJI를 켠 채로 Claude Code에 질문을 보내면 자동으로 창이 뜨도록 합니다.

1. 다음 파일을 열거나 만든다:
   - 전역: `%USERPROFILE%\.claude\settings.json` (Windows) / `~/.claude/settings.json` (Mac/Linux)
   - 또는 프로젝트 한정: `<프로젝트>/.claude/settings.json`

2. 아래 JSON의 `hooks` 키 내용을 합쳐 넣는다 (이미 `hooks`가 있으면 안의 배열만 추가):

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "curl -s --max-time 1 http://127.0.0.1:17428/show > NUL 2>&1"
          }
        ]
      }
    ]
  }
}
```

3. Claude Code를 재시작하고 아무 질문이나 던져본다 → 우측 하단에 MOHAJI 팝업이 뜨면 성공.

## 작동 원리

```
[Claude Code]
     │ user types prompt
     ▼
[UserPromptSubmit hook]  ── curl ──▶  [MOHAJI 로컬 HTTP 127.0.0.1:17428]
                                              │
                                              ▼
                                       Electron 메인 프로세스
                                       → BrowserWindow.show()
```

- MOHAJI 메인 프로세스가 `127.0.0.1:17428`에서 `/show` `/hide` `/toggle` 엔드포인트를 listen
- Claude Code 훅이 `curl`로 그 엔드포인트를 호출
- 외부 네트워크에서는 연결을 차단(`isLocal` 검사)

## 포트 충돌이 나면

다른 앱이 17428을 쓰고 있으면 환경변수로 바꿉니다.

Windows PowerShell:
```powershell
$env:MOHAJI_PORT=12345; & "C:\Program Files\MOHAJI\MOHAJI.exe"
```

훅 JSON 안의 포트 번호도 같이 바꿔주세요.

## 빌드 (Windows .exe 만들기)

본인 Windows PC에서:

```bash
npm run build:win
```

`release/` 폴더에 `MOHAJI-Setup-x.x.x.exe` (NSIS 인스톨러)와 `MOHAJI-x.x.x.exe` (포터블) 가 생성됩니다. GitHub Releases에 이 파일들을 첨부하면 다른 사람도 다운받아 쓸 수 있습니다.

> **주의**: 코드 서명 인증서 없이 만든 .exe는 Windows SmartScreen 경고가 뜹니다. "추가 정보 → 실행"을 눌러야 실행됩니다. 코드 서명을 사면(연 수십만원) 경고가 사라지지만, 토이프로젝트엔 보통 그냥 둡니다.

## .env / 환경변수

현재 v1은 외부 API를 쓰지 않아 `.env` 가 필요 없습니다. 나중에 OpenAI/Anthropic API로 문제 자동 생성 기능을 추가할 때만 `.env`로 키를 관리하세요.

```
# .env (예시 — 지금은 필요 없음)
ANTHROPIC_API_KEY=sk-ant-...
```

`.env`는 `.gitignore`에 이미 들어 있습니다. 절대 커밋하지 마세요.

## 데이터 저장 위치

- 진도/틀린 문제/설정: 브라우저(렌더러)의 `localStorage`. 키: `mohaji.state.v1`
- 앱별 사용자 데이터 폴더 (Electron):
  - Windows: `%APPDATA%\mohaji\Local Storage`
  - Mac: `~/Library/Application Support/mohaji/Local Storage`

## 폴더 구조

```
MOHAJI/
├── electron/                # Electron 메인 프로세스 (TS)
│   ├── main.ts              # 윈도우/트레이/단일 인스턴스
│   ├── preload.ts           # IPC 브리지
│   └── server.ts            # 훅 수신용 로컬 HTTP 서버
├── src/                     # React 렌더러
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── types.ts
│   ├── components/
│   ├── hooks/useStorage.ts  # localStorage 영속화
│   ├── lib/content.ts
│   └── data/content.json    # CS 지식 + 문제
├── hooks-template/          # Claude Code 훅 등록 예시
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.electron.json
└── README.md
```

## 컨텐츠 추가하기

`src/data/content.json`을 열어서 카테고리·지식 카드·문제를 직접 추가하세요. 형식:

```json
{
  "id": "ds-7",
  "title": "트라이",
  "summary": "...",
  "detail": "..."
}
```

```json
{
  "id": "ds-q-6",
  "question": "...",
  "choices": ["A", "B", "C", "D"],
  "answerIndex": 0,
  "explanation": "..."
}
```

## 알려진 한계

- **자동 팝업은 Claude Code 한정**입니다. ChatGPT 데스크톱·Cursor·Copilot 같은 다른 AI는 외부에 신호를 주지 않아 자동 감지가 불가능합니다. 트레이 아이콘 클릭으로 수동 토글 가능.
- **macOS 코드 서명**은 별도 설정이 필요합니다 (Apple Developer ID). 미서명 빌드는 우클릭 → 열기로 실행 가능.
- 화면이 여러 개일 때 항상 *주 모니터* 우측 하단에 뜹니다. 멀티 모니터 위치 선택은 v2 후보.

## 라이선스

MIT (자유롭게 쓰고 고쳐도 됨)

## 회고

**잘된 점**
- Claude Code 훅 한 줄 추가로 "자동 노출" 효과를 깔끔하게 구현
- 백엔드 서버 없이 JSON + localStorage만으로 v1 완결
- 컨텐츠 분리(content.json)로 비개발자도 문제 추가 가능

**추가하면 좋을 것**
- AI로 문제 자동 생성 (Anthropic API + .env 키)
- 멀티 모니터 위치 선택
- 단축키 폴백 (Claude Code 외 AI에서도 수동 호출)
- 통계 대시보드 (카테고리별 정답률)
- 컨텐츠 시드 확장 (디자인 패턴 / 보안 / 분산 시스템 등)

**알려진 버그/주의**
- 코드 서명 없는 Windows 빌드는 SmartScreen 경고가 뜸
- 포트 17428 점유 시 사용자가 직접 환경변수 변경 필요
- ESC로 닫는 동작은 창에 포커스가 있을 때만 — 포커스가 없으면 트레이/X 버튼으로
