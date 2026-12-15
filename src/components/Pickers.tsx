import React from 'react';
import { MODES } from '../config';
import type { ModeId } from '../config';
import { visibleCategories } from '../data/categories';
import type { CategoryId, Difficulty } from '../types';

// 'all' هنا معناها «متدرّج»: الجولة بتصعد من سهل لصعب جدًا.
export const DIFFICULTIES: { value: Difficulty | 'all'; label: string }[] = [
    { value: 'all', label: 'متدرّج' },
    { value: 'سهل', label: 'سهل' },
    { value: 'متوسط', label: 'متوسط' },
    { value: 'فوق المتوسط', label: 'فوق المتوسط' },
    { value: 'صعب', label: 'صعب' },
    { value: 'صعب جدًا', label: 'صعب جدًا' },
];

export function ModePicks({ value, onChange }: { value: ModeId; onChange: (next: ModeId) => void }) {
    return <div className="gh-picks" role="group" aria-label="اختر وضع اللعب">
        {MODES.map((item) => <button
            key={item.id}
            type="button"
            className="gh-pick"
            aria-pressed={value === item.id}
            data-active={value === item.id}
            onClick={() => onChange(item.id)}
        >{item.title}</button>)}
    </div>;
}

export function CategoryPicks({ value, onChange }: { value: CategoryId | 'mixed'; onChange: (next: CategoryId | 'mixed') => void }) {
    return <div className="gh-picks" role="group" aria-label="اختر القسم">
        <button type="button" className="gh-pick" aria-pressed={value === 'mixed'} data-active={value === 'mixed'} onClick={() => onChange('mixed')}>كل الأقسام</button>
        {visibleCategories().map((category) => <button
            key={category.id}
            type="button"
            className="gh-pick"
            aria-pressed={value === category.id}
            data-active={value === category.id}
            onClick={() => onChange(category.id)}
        >{category.name}</button>)}
    </div>;
}

export function DifficultyPicks({ value, onChange }: { value: Difficulty | 'all'; onChange: (next: Difficulty | 'all') => void }) {
    return <div className="gh-picks" role="group" aria-label="اختر المستوى">
        {DIFFICULTIES.map((item) => <button
            key={item.value}
            type="button"
            className="gh-pick"
            aria-pressed={value === item.value}
            data-active={value === item.value}
            onClick={() => onChange(item.value)}
        >{item.label}</button>)}
    </div>;
}
