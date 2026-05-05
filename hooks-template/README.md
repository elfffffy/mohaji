# Claude Code 훅 등록 가이드

MOHAJI 앱이 켜진 상태에서 Claude Code에 질문을 보내면 자동으로 우측 하단에 팝업이 뜨도록 하는 설정입니다.

## 1. 어디에 넣을지 정하기

- **전역 (모든 프로젝트에 적용)**: `~/.claude/settings.json` (Windows: `%USERPROFILE%\.claude\settings.json`)
- **프로젝트 한정**: 해당 프로젝트 폴더의 `.claude/settings.json`

## 2. 훅 추가

`settings.example.json`의 `hooks` 키 내용을 본인 settings.json에 합쳐 넣으세요. 이미 `hooks`가 있으면 그 안의 배열만 추가합니다.

## 3. 동작 확인

1. MOHAJI 앱을 실행한다 (트레이에 아이콘 보임)
2. Claude Code를 켠 뒤 아무 질문이나 친다
3. 우측 하단에 MOHAJI 팝업이 뜨면 성공

## 4. 트러블슈팅

- 팝업이 안 뜬다 → MOHAJI 트레이 아이콘 우클릭에서 표시된 포트로 직접 접속해서 동작 테스트:
  - `curl http://127.0.0.1:17428/show`
- 포트 충돌 → MOHAJI 실행 시 환경변수 `MOHAJI_PORT=12345` 로 다른 포트 지정 후, 위 settings.json의 포트도 함께 바꾸기
- Windows에서 `curl`이 없다고 나오면 Win10 1803 이상에서는 기본 포함되어 있습니다. 문제가 계속되면 PowerShell 버전을 사용하세요:
  ```
  "command": "powershell -NoProfile -Command \"try { Invoke-WebRequest -Uri 'http://127.0.0.1:17428/show' -TimeoutSec 1 -UseBasicParsing | Out-Null } catch {}\""
  ```
