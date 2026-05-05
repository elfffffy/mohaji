import { useState } from 'react';
import { getAllKnowledge } from '../lib/content';

interface Props {
  enabledCategoryIds: string[];
  index: number;
  onIndexChange: (next: number) => void;
}

export function KnowledgeCard({ enabledCategoryIds, index, onIndexChange }: Props) {
  const items = getAllKnowledge(enabledCategoryIds);
  const [showDetail, setShowDetail] = useState(false);

  if (items.length === 0) {
    return (
      <div className="card empty">
        <p>활성화된 카테고리가 없어요. 설정 탭에서 골라주세요.</p>
      </div>
    );
  }

  const safeIndex = ((index % items.length) + items.length) % items.length;
  const item = items[safeIndex];

  const next = () => {
    setShowDetail(false);
    onIndexChange(safeIndex + 1);
  };
  const prev = () => {
    setShowDetail(false);
    onIndexChange(safeIndex - 1);
  };

  return (
    <div className="card">
      <div className="card-meta">
        <span className="badge">{item.emoji} {item.categoryName}</span>
        <span className="counter">{safeIndex + 1} / {items.length}</span>
      </div>
      <h2 className="card-title">{item.title}</h2>
      <p className="card-summary">{item.summary}</p>
      {showDetail && <p className="card-detail">{item.detail}</p>}
      <div className="card-actions">
        <button className="ghost" onClick={prev} aria-label="이전">←</button>
        <button className="primary" onClick={() => setShowDetail((v) => !v)}>
          {showDetail ? '간략히' : '자세히'}
        </button>
        <button className="ghost" onClick={next} aria-label="다음">→</button>
      </div>
    </div>
  );
}
