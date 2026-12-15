import type { Question } from '../types';
import { QUESTIONS } from './questions';

const CAIRO = 'Africa/Cairo';

export function todayKey(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: CAIRO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function todayLabel(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('ar-EG', { timeZone: CAIRO, weekday: 'long', day: 'numeric', month: 'long' }).format(now);
}

// سؤال اليوم ثابت خلال اليوم بتوقيت القاهرة: نفس السؤال لكل من يفتح التطبيق.
export function questionOfTheDay(now: Date = new Date()): Question {
    const key = todayKey(now);
    let hash = 0;
    for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) % 100000;
    return QUESTIONS[hash % QUESTIONS.length];
}
