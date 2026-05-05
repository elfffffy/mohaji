import contentData from '../data/content.json';
import type { Content, Category, KnowledgeItem, QuizItem } from '../types';

const content: Content = contentData as Content;

export function getEnabledCategories(enabledIds: string[]): Category[] {
  return content.categories.filter((c) => enabledIds.includes(c.id));
}

export function getAllCategories(): Category[] {
  return content.categories;
}

export function getAllKnowledge(enabledIds: string[]): Array<KnowledgeItem & { categoryId: string; categoryName: string; emoji: string }> {
  return getEnabledCategories(enabledIds).flatMap((c) =>
    c.items.map((item) => ({
      ...item,
      categoryId: c.id,
      categoryName: c.name,
      emoji: c.emoji,
    }))
  );
}

export function getAllQuizzes(enabledIds: string[]): Array<QuizItem & { categoryId: string; categoryName: string; emoji: string }> {
  return getEnabledCategories(enabledIds).flatMap((c) =>
    c.quizzes.map((q) => ({
      ...q,
      categoryId: c.id,
      categoryName: c.name,
      emoji: c.emoji,
    }))
  );
}

export function getQuizById(id: string) {
  for (const c of content.categories) {
    const q = c.quizzes.find((x) => x.id === id);
    if (q) return { ...q, categoryId: c.id, categoryName: c.name, emoji: c.emoji };
  }
  return null;
}
