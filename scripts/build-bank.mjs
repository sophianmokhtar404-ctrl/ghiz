// يقرأ بنك الأسئلة التحريري (content/questions.source.json) ويتحقق منه،
// ثم يولّد src/data/questions.generated.ts بدون فهرس الإجابة الصحيحة (بصمة فقط).
//
// التشغيل: node scripts/build-bank.mjs [--published-only]
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const sourcePath = path.join(root, 'content/questions.source.json');
const outPath = path.join(root, 'src/data/questions.generated.ts');
const publishedOnly = process.argv.includes('--published-only');

const SALT = 'ghiz:v1:';

function fnv1a(text) {
    let hash = 0x811c9dc5;
    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
}

const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const problems = [];
const seenPrompts = new Map();

const questions = raw.questions.filter((question) => {
    const label = question.id || '(بدون معرّف)';
    if (!question.id) problems.push(`${label}: معرّف ناقص`);
    if (!question.prompt || question.prompt.trim().length < 8) problems.push(`${label}: نص السؤال قصير`);
    if (!Array.isArray(question.choices) || question.choices.length !== 4) problems.push(`${label}: لازم ٤ اختيارات`);
    if (typeof question.answer !== 'number' || question.answer < 0 || question.answer >= (question.choices || []).length) problems.push(`${label}: فهرس الإجابة غير صالح`);
    if (!question.explanation || question.explanation.trim().length < 10) problems.push(`${label}: تفسير ناقص`);
    if (!question.source || !question.source.name || !question.source.detail) problems.push(`${label}: مصدر ناقص (الاسم والوصف إلزاميين)`);
    if (!['سهل', 'متوسط', 'فوق المتوسط', 'صعب', 'صعب جدًا'].includes(question.difficulty)) problems.push(`${label}: مستوى صعوبة غير معروف`);
    if (!['مسودة', 'قيد المراجعة', 'منشور'].includes(question.review)) problems.push(`${label}: حالة مراجعة غير معروفة`);
    const normalized = (question.prompt || '').replace(/\s+/g, ' ').trim();
    if (seenPrompts.has(normalized)) problems.push(`${label}: سؤال مكرر مع ${seenPrompts.get(normalized)}`);
    else seenPrompts.set(normalized, label);
    if (publishedOnly && question.review !== 'منشور') return false;
    return true;
});

const publicQuestions = questions.map((question) => ({
    id: question.id,
    category: question.category,
    prompt: question.prompt,
    choices: question.choices,
    hint: question.hint,
    explanation: question.explanation,
    source: question.source,
    difficulty: question.difficulty,
    review: question.review,
    short: question.short,
    answerHash: fnv1a(`${SALT}${question.id}|${question.choices[question.answer].trim()}`),
}));

const count = (key) => publicQuestions.reduce((acc, question) => {
    acc[question[key]] = (acc[question[key]] || 0) + 1;
    return acc;
}, {});

const header = `// ملف مولّد آليًا من content/questions.source.json بواسطة scripts/build-bank.mjs.
// لا تعدّله يدويًا: عدّل المصدر ثم شغّل السكربت.
import type { Question } from '../types';

export const BANK_META = ${JSON.stringify({
    generatedAt: new Date().toISOString(),
    publishedOnly,
    count: publicQuestions.length,
    byCategory: count('category'),
    byDifficulty: count('difficulty'),
    byReview: count('review'),
}, null, 4)} as const;

export const PUBLIC_QUESTIONS: Question[] = `;

fs.writeFileSync(outPath, `${header}${JSON.stringify(publicQuestions, null, 4)};\n`);

console.log(JSON.stringify({
    written: outPath,
    count: publicQuestions.length,
    problems,
    byCategory: count('category'),
    byDifficulty: count('difficulty'),
}, null, 2));
if (problems.length > 0) {
    console.error(`\n${problems.length} مشكلة محتاجة إصلاح قبل النشر.`);
    process.exitCode = 1;
}
