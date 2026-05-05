export interface KnowledgeItem {
  id: string;
  title: string;
  summary: string;
  detail: string;
}

export interface QuizItem {
  id: string;
  question: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  items: KnowledgeItem[];
  quizzes: QuizItem[];
}

export interface Content {
  categories: Category[];
}

export type Mode = 'knowledge' | 'quiz' | 'wrong' | 'settings';
export type Theme = 'light' | 'dark';

export interface PersistedState {
  enabledCategoryIds: string[];
  wrongQuizIds: string[];
  solvedQuizIds: string[];
  seenItemIds: string[];
  theme: Theme;
  // 다음 카드 인덱스 — 새로고침해도 이어볼 수 있게
  knowledgeIndex: number;
  quizIndex: number;
}
