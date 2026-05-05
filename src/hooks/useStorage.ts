import { useEffect, useState } from 'react';
import type { PersistedState } from '../types';

const STORAGE_KEY = 'mohaji.state.v1';

const defaultState: PersistedState = {
  enabledCategoryIds: ['ds', 'algo', 'os', 'net', 'db'],
  wrongQuizIds: [],
  solvedQuizIds: [],
  seenItemIds: [],
  theme: 'light',
  knowledgeIndex: 0,
  quizIndex: 0,
};

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

export function useStorage(): [PersistedState, (next: Partial<PersistedState>) => void] {
  const [state, setState] = useState<PersistedState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 저장 실패는 조용히 무시 (privacy mode 등)
    }
  }, [state]);

  const update = (next: Partial<PersistedState>) => {
    setState((prev) => ({ ...prev, ...next }));
  };

  return [state, update];
}
