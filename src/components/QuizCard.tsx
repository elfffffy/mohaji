import { useState, useMemo, useEffect } from 'react';
import { getAllQuizzes } from '../lib/content';

interface Props {
  enabledCategoryIds: string[];
  index: number;
  onIndexChange: (next: number) => void;
  onAnswer: (quizId: string, correct: boolean) => void;
}

export function QuizCard({ enabledCategoryIds, index, onIndexChange, onAnswer }: Props) {
  const quizzes = useMemo(() => getAllQuizzes(enabledCategoryIds), [enabledCategoryIds]);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setPicked(null);
    setRevealed(false);
  }, [index, enabledCategoryIds]);

  if (quizzes.length === 0) {
    return (
      <div className="card empty">
        <p>활성화된 카테고리가 없어요. 설정 탭에서 골라주세요.</p>
      </div>
    );
  }

  const safeIndex = ((index % quizzes.length) + quizzes.length) % quizzes.length;
  const q = quizzes[safeIndex];

  const choose = (i: number) => {
    if (revealed) return;
    setPicked(i);
    setRevealed(true);
    onAnswer(q.id, i === q.answerIndex);
  };

  const next = () => onIndexChange(safeIndex + 1);
  const prev = () => onIndexChange(safeIndex - 1);

  return (
    <div className="card">
      <div className="card-meta">
        <span className="badge">{q.emoji} {q.categoryName}</span>
        <span className="counter">{safeIndex + 1} / {quizzes.length}</span>
      </div>
      <h2 className="card-title small">{q.question}</h2>
      <ul className="choices">
        {q.choices.map((choice, i) => {
          let cls = 'choice';
          if (revealed) {
            if (i === q.answerIndex) cls += ' correct';
            else if (i === picked) cls += ' wrong';
          } else if (picked === i) {
            cls += ' picked';
          }
          return (
            <li key={i}>
              <button className={cls} onClick={() => choose(i)} disabled={revealed}>
                <span className="choice-num">{i + 1}</span>
                <span>{choice}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {revealed && (
        <div className={picked === q.answerIndex ? 'feedback correct' : 'feedback wrong'}>
          <strong>{picked === q.answerIndex ? '정답 ✅' : '오답 ❌'}</strong>
          <p>{q.explanation}</p>
        </div>
      )}
      <div className="card-actions">
        <button className="ghost" onClick={prev} aria-label="이전">←</button>
        <button className="primary" onClick={next}>다음 문제</button>
        <button className="ghost" onClick={next} aria-label="다음">→</button>
      </div>
    </div>
  );
}
