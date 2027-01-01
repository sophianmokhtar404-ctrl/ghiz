// يبني بنك الأسئلة المختصر للسيرفر: بدون إجابة صريحة، ببصمة زي العميل بالظبط.
// التشغيل: node scripts/build-server-bank.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const SALT = 'ghiz:v1:';

function fnv1a(text) {
    let hash = 0x811c9dc5;
    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
}

const raw = JSON.parse(fs.readFileSync(path.join(root, 'content/questions.source.json'), 'utf8'));
const rows = raw.questions
    .filter((q) => q.review === 'منشور')
    .map((q) => [q.id, q.prompt, q.choices, q.difficulty, fnv1a(`${SALT}${q.id}|${q.choices[q.answer].trim()}`), q.category]);

const out = `// ملف مولّد آليًا من content/questions.source.json بواسطة scripts/build-server-bank.mjs.
// [id, prompt, choices, difficulty, answerHash, category] — نفس بصمة العميل، بدون فهرس الإجابة.
export const BANK = ${JSON.stringify(rows)};
`;
fs.writeFileSync(path.join(root, 'server/bank.js'), out);
console.log('questions:', rows.length, 'bytes:', out.length);
