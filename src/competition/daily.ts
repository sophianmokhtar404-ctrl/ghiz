import type { CategoryId, Question } from '../types';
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
// المجال: 5 أسئلة من المجال اللي اختاره اللاعب + 5 من مجالات تانية عشوائي.
const RANK: Record<string, number> = { 'سهل': 1, 'متوسط': 2, 'فوق المتوسط': 3, 'صعب': 4, 'صعب جدًا': 5 };

function rankOf(question: Question): number {
    return RANK[question.difficulty] ?? 0;
}

// اختيار موزّع على مستويات الصعوبة من مخزون واحد.
function spreadPick(pool: Question[], count: number, random: () => number): Question[] {
    const shuffled = shuffleWith(pool, random);
    const byLevel = ['سهل', 'متوسط', 'فوق المتوسط', 'صعب', 'صعب جدًا']
        .map((level) => shuffled.filter((question) => question.difficulty === level));
    const picked: Question[] = [];
    let guard = 0;
    while (picked.length < count && guard < 50) {
        for (const bucket of byLevel) {
            if (picked.length >= count) break;
            const next = bucket.shift();
            if (next) picked.push(next);
        }
        guard += 1;
    }
    return picked;
}

const LEVEL_ORDER = ['سهل', 'متوسط', 'فوق المتوسط', 'صعب', 'صعب جدًا'];

// رقم اليوم داخل الشهر (0 لأول يوم).
function dayIndex(dateKey: string): number {
    return Math.max(0, Number(dateKey.slice(8, 10)) - 1);
}

// ترتيب ثابت لكل شهر: خلط بذرة ثابتة، وبعد كده توزيع على مستويات الصعوبة بالتناوب
// عشان أي 5 أسئلة ورا بعض يبقوا متنوعين في الصعوبة.
function orderedByLevel(pool: Question[], seed: string): Question[] {
    const random = mulberry32(seedFrom(seed));
    const byLevel = LEVEL_ORDER.map((level) => shuffleWith(pool.filter((question) => question.difficulty === level), random));
    const out: Question[] = [];
    let index = 0;
    while (out.length < pool.length) {
        for (const bucket of byLevel) {
            if (index < bucket.length) out.push(bucket[index]);
        }
        index += 1;
    }
    return out;
}

// شريحة من الترتيب الشهري: مفيش سؤال بيتكرر في نفس الشهر
// إلا لو المخزون خلص (ساعتها بيلف من الأول).
function sliceNoRepeat(pool: Question[], start: number, count: number): Question[] {
    if (!pool.length) return [];
    const out: Question[] = [];
    for (let i = 0; i < count; i += 1) out.push(pool[(start + i) % pool.length]);
    return out;
}

export function buildDailyQuestions(dateKey: string = todayKey(), categoryId: CategoryId | 'mixed' = 'mixed'): Question[] {
    const random = mulberry32(seedFrom(`ghiz-daily:${dateKey}:${categoryId}`));
    const month = dateKey.slice(0, 7);
    const day = dayIndex(dateKey);
    let picked: Question[] = [];

    if (categoryId === 'mixed') {
        for (const slot of DAILY_MIX) {
            const pool = QUESTIONS.filter((question) => question.difficulty === slot.level);
            const ordered = orderedByLevel(pool, `ghiz-mix:${month}:${slot.level}`);
            picked.push(...sliceNoRepeat(ordered, day * slot.count, slot.count));
        }
    } else {
        const inCategory = QUESTIONS.filter((question) => question.category === categoryId);
        const others = QUESTIONS.filter((question) => question.category !== categoryId);
        const catOrder = orderedByLevel(inCategory, `ghiz-cat:${month}:${categoryId}`);
        const otherOrder = orderedByLevel(others, `ghiz-others:${month}:${categoryId}`);
        picked = [
            ...sliceNoRepeat(catOrder, day * 5, 5),
            ...sliceNoRepeat(otherOrder, day * 5, 5),
        ];
    }

    const wanted = DAILY_MIX.reduce((sum, slot) => sum + slot.count, 0);
    if (picked.length < wanted) {
        const rest = QUESTIONS.filter((question) => !picked.includes(question));
        picked.push(...shuffleWith(rest, random).slice(0, wanted - picked.length));
    }

    return picked
        .sort((a, b) => rankOf(a) - rankOf(b))
        .map((question) => ({ ...question, choices: shuffleWith(question.choices, random) }));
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
