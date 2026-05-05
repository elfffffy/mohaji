import { useState } from 'react';
import { getQuizById } from '../lib/content';

interface Props {
  wrongIds: string[];
  onClear: () => void;
  onRetry: (quizId: string, correct: boolean) => void;
}

export function WrongAnswers({ wrongIds, onClear, onRetry }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<string, number>>({});

  if (wrongIds.length === 0) {
    return (
      <div className="card empty">
        <p>아직 틀린 문제가 없어요. 잘하고 있어요! 🎉</p>
      </div>
    );
  }

  return (
    <div className="card scroll">
      <div className="card-meta">
        <span className="badge">📒 정리함</span>
        <span className="counter">{wrongIds.length}개</span>
      </div>
      <ul className="wrong-list">
        {wrongIds.map((id) => {
          const q = getQuizById(id);
          if (!q) return null;
          const isOpen = openId === id;
          const picked = picks[id];
          return (
            <li key={id} className="wrong-item">
              <button className="wrong-toggle" onClick={() => setOpenId(isOpen ? null : id)}>
                <span className="badge small">{q.emoji} {q.categoryName}</span>
                <span className="wrong-q">{q.question}</span>
                <span className="caret">{isOpen ? '▲' : '▼'}</span>
              </button>
              {isOpen && (
                <div className="wrong-detail">
                  <ul className="choices">
                    {q.choices.map((c, i) => {
                      let cls = 'choice';
                      if (picked !== undefined) {
                        if (i === q.answerIndex) cls += ' correct';
                        else if (i === picked) cls += ' wrong';
                      }
                      return (
                        <li key={i}>
                          <button
                            className={cls}
                            onClick={() => {
                              if (picked !== undefined) return;
                              setPicks((p) => ({ ...p, [id]: i }));
                              onRetry(id, i === q.answerIndex);
                            }}
                            disabled={picked !== undefined}
                          >
                            <span className="choice-num">{i + 1}</span>
                            <span>{c}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {picked !== undefined && (
                    <div className={picked === q.answerIndex ? 'feedback correct' : 'feedback wrong'}>
                      <strong>{picked === q.answerIndex ? '이번엔 맞췄어요 ✅' : '아직 헷갈리네요'}</strong>
                      <p>{q.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="card-actions">
        <button className="ghost danger" onClick={onClear}>모두 비우기</button>
      </div>
    </div>
  );
}
