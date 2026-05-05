import { getAllCategories } from '../lib/content';

interface Props {
  enabledIds: string[];
  onToggle: (id: string) => void;
  onResetProgress: () => void;
  hookPort: number;
}

export function Settings({ enabledIds, onToggle, onResetProgress, hookPort }: Props) {
  const cats = getAllCategories();
  return (
    <div className="card scroll">
      <div className="card-meta">
        <span className="badge">⚙ 설정</span>
      </div>
      <h3 className="section-title">카테고리 선택</h3>
      <ul className="category-list">
        {cats.map((c) => {
          const on = enabledIds.includes(c.id);
          return (
            <li key={c.id}>
              <label className="toggle-row">
                <input type="checkbox" checked={on} onChange={() => onToggle(c.id)} />
                <span>{c.emoji} {c.name}</span>
                <span className="muted">({c.items.length}개 지식 / {c.quizzes.length}개 문제)</span>
              </label>
            </li>
          );
        })}
      </ul>

      <h3 className="section-title">진도 초기화</h3>
      <p className="muted">푼 문제·틀린 문제·본 카드 기록을 모두 비웁니다.</p>
      <button className="ghost danger" onClick={onResetProgress}>진도 초기화</button>

      <h3 className="section-title">Claude Code 훅</h3>
      <p className="muted">
        AI에게 질문하면 자동으로 이 창이 뜨도록 하려면{' '}
        <code>~/.claude/settings.json</code>에 훅을 추가하세요.
      </p>
      <pre className="code-block">
{`"hooks": {
  "UserPromptSubmit": [{ "hooks": [{ "type": "command",
    "command": "curl -s --max-time 1 http://127.0.0.1:${hookPort}/show > NUL 2>&1" }] }],
  "Stop": [{ "hooks": [{ "type": "command",
    "command": "curl -s --max-time 1 http://127.0.0.1:${hookPort}/hide > NUL 2>&1" }] }]
}`}
      </pre>
      <p className="muted small">
        포트 충돌 시 환경변수 <code>MOHAJI_PORT</code>로 다른 포트를 쓰고, 위 JSON의 포트도 함께 바꿔주세요.
      </p>
    </div>
  );
}
