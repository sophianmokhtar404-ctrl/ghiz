import { hashChoice } from '../lib/hash';
import type { Question } from '../types';
import { BANK_META, PUBLIC_QUESTIONS } from './questions.generated';

// بنك الأسئلة كما يصل للتطبيق: بدون فهرس الإجابة الصحيحة، بصمة فقط.
// المصدر التحريري في content/questions.source.json، والتوليد بـ scripts/build-bank.mjs.
export const QUESTIONS: Question[] = PUBLIC_QUESTIONS;
export { BANK_META };

export function isCorrect(question: Question, index: number): boolean {
    const choice = question.choices[index];
    return typeof choice === 'string' && hashChoice(question.id, choice) === question.answerHash;
}

export function answerIndex(question: Question): number {
    return question.choices.findIndex((choice) => hashChoice(question.id, choice) === question.answerHash);
}

export function publishedQuestions(): Question[] {
    return QUESTIONS.filter((question) => question.review === 'منشور');
}

export function questionsByCategory(categoryId: string): Question[] {
    return QUESTIONS.filter((question) => question.category === categoryId);
}

export const REVIEW_LABEL: Record<string, string> = {
    'مسودة': 'مسودة داخلية، لم تُنشر',
    'قيد المراجعة': 'قيد المراجعة التحريرية',
    'منشور': 'منشور بعد المراجعة',
};
