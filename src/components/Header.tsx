import type { Mode, Theme } from '../types';

interface Props {
  mode: Mode;
  onChangeMode: (m: Mode) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onClose: () => void;
  wrongCount: number;
}

export function Header({ mode, onChangeMode, theme, onToggleTheme, onClose, wrongCount }: Props) {
  return (
    <div className="header">
      <div className="title">
        <span className="emoji">📚</span>
        <span>MOHAJI</span>
      </div>
      <div className="tabs">
        <button
          className={mode === 'knowledge' ? 'tab active' : 'tab'}
          onClick={() => onChangeMode('knowledge')}
          title="CS 지식"
        >
          지식
        </button>
        <button
          className={mode === 'quiz' ? 'tab active' : 'tab'}
          onClick={() => onChangeMode('quiz')}
          title="문제 풀기"
        >
          문제
        </button>
        <button
          className={mode === 'wrong' ? 'tab active' : 'tab'}
          onClick={() => onChangeMode('wrong')}
          title="틀린 문제 모아보기"
        >
          정리함{wrongCount > 0 ? ` (${wrongCount})` : ''}
        </button>
        <button
          className={mode === 'settings' ? 'tab active' : 'tab'}
          onClick={() => onChangeMode('settings')}
          title="설정"
        >
          ⚙
        </button>
      </div>
      <div className="header-actions">
        <button className="icon-btn" onClick={onToggleTheme} title="테마 전환">
          {theme === 'dark' ? '☀' : '🌙'}
        </button>
        <button className="icon-btn close" onClick={onClose} title="숨기기 (ESC)">
          ✕
        </button>
      </div>
    </div>
  );
}
