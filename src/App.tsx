import { useEffect } from 'react';
import { Header } from './components/Header';
import { KnowledgeCard } from './components/KnowledgeCard';
import { QuizCard } from './components/QuizCard';
import { WrongAnswers } from './components/WrongAnswers';
import { Settings } from './components/Settings';
import { useStorage } from './hooks/useStorage';
import type { Mode } from './types';
import { useState } from 'react';

const HOOK_PORT_DEFAULT = 17428;

export default function App() {
  const [state, setState] = useStorage();
  const [mode, setMode] = useState<Mode>('knowledge');

  // 테마는 body에 클래스 부여 — CSS 변수로 일괄 적용
  useEffect(() => {
    document.body.classList.toggle('dark', state.theme === 'dark');
    document.body.classList.toggle('light', state.theme === 'light');
  }, [state.theme]);

  const onToggleTheme = () => {
    setState({ theme: state.theme === 'dark' ? 'light' : 'dark' });
  };

  const onClose = async () => {
    if (typeof window !== 'undefined' && (window as any).mohaji?.hide) {
      await (window as any).mohaji.hide();
    }
  };

  const onAnswer = (quizId: string, correct: boolean) => {
    if (correct) {
      setState({
        solvedQuizIds: Array.from(new Set([...state.solvedQuizIds, quizId])),
        wrongQuizIds: state.wrongQuizIds.filter((id) => id !== quizId),
      });
    } else {
      setState({
        wrongQuizIds: Array.from(new Set([...state.wrongQuizIds, quizId])),
      });
    }
  };

  const onToggleCategory = (id: string) => {
    const enabled = state.enabledCategoryIds.includes(id)
      ? state.enabledCategoryIds.filter((x) => x !== id)
      : [...state.enabledCategoryIds, id];
    setState({ enabledCategoryIds: enabled.length === 0 ? [id] : enabled });
  };

  const onResetProgress = () => {
    if (!confirm('진도를 모두 초기화할까요? 되돌릴 수 없어요.')) return;
    setState({
      wrongQuizIds: [],
      solvedQuizIds: [],
      seenItemIds: [],
      knowledgeIndex: 0,
      quizIndex: 0,
    });
  };

  const onClearWrong = () => {
    if (!confirm('정리함을 모두 비울까요?')) return;
    setState({ wrongQuizIds: [] });
  };

  return (
    <div className="app">
      <Header
        mode={mode}
        onChangeMode={setMode}
        theme={state.theme}
        onToggleTheme={onToggleTheme}
        onClose={onClose}
        wrongCount={state.wrongQuizIds.length}
      />
      <div className="content">
        {mode === 'knowledge' && (
          <KnowledgeCard
            enabledCategoryIds={state.enabledCategoryIds}
            index={state.knowledgeIndex}
            onIndexChange={(next) => setState({ knowledgeIndex: next })}
          />
        )}
        {mode === 'quiz' && (
          <QuizCard
            enabledCategoryIds={state.enabledCategoryIds}
            index={state.quizIndex}
            onIndexChange={(next) => setState({ quizIndex: next })}
            onAnswer={onAnswer}
          />
        )}
        {mode === 'wrong' && (
          <WrongAnswers
            wrongIds={state.wrongQuizIds}
            onClear={onClearWrong}
            onRetry={onAnswer}
          />
        )}
        {mode === 'settings' && (
          <Settings
            enabledIds={state.enabledCategoryIds}
            onToggle={onToggleCategory}
            onResetProgress={onResetProgress}
            hookPort={HOOK_PORT_DEFAULT}
          />
        )}
      </div>
    </div>
  );
}
