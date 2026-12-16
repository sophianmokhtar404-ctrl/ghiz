import type { Question } from '../types';
import { QUESTIONS } from '../data/questions';
import { todayKey } from '../data/daily';
import { DAILY_MIX, POINTS_BY_DIFFICULTY } from './config';

// مولّد أرقام شبه عشوائي بذرة ثابتة: نفس اليوم = نفس الأسئلة ونفس ترتيب الاختيارات لكل اللاعبين.
function mulberry32(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function seedFrom(text: string): number {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash;
}

function shuffleWith<T>(items: T[], random: () => number): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        const value = copy[i];
        copy[i] = copy[j];
        copy[j] = value;
    }
    return copy;
}

// نفس الترتيب العشوائي لكل لاعب، لكن من غير ما نكشف الإجابة: بصمة الإجابة مربوطة بالنص نفسه.
export function buildDailyQuestions(dateKey: string = todayKey()): Question[] {
    const random = mulberry32(seedFrom(`ghiz-daily:${dateKey}`));
    const picked: Question[] = [];
    for (const slot of DAILY_MIX) {
        const pool = QUESTIONS.filter((question) => question.difficulty === slot.level);
        const chosen = shuffleWith(pool, random).slice(0, slot.count);
        picked.push(...chosen);
    }
    // لو مستوى معيّن مفيهوش أسئلة كفاية، نكمّل من الباقي.
    if (picked.length < DAILY_MIX.reduce((sum, slot) => sum + slot.count, 0)) {
        const rest = QUESTIONS.filter((question) => !picked.includes(question));
        picked.push(...shuffleWith(rest, random).slice(0, 10 - picked.length));
    }
    return picked.map((question) => ({ ...question, choices: shuffleWith(question.choices, random) }));
}

export function pointsFor(question: Question, attemptsUsed: number): number {
    const full = POINTS_BY_DIFFICULTY[question.difficulty] ?? 10;
    if (attemptsUsed <= 1) return full;
    if (attemptsUsed === 2) return Math.round(full / 2);
    return 0;
}

export function monthKey(dateKey: string): string {
    return dateKey.slice(0, 7);
}

// عدد الأيام الباقية في الشهر الحالي (تقديري، لتوضيح الميعاد في الواجهة).
export function daysLeftInMonth(now: Date = new Date()): number {
    const dateKey = todayKey(now);
    const [year, month, day] = dateKey.split('-').map(Number);
    const end = new Date(Date.UTC(year, month, 0));
    return Math.max(0, end.getUTCDate() - day);
}
