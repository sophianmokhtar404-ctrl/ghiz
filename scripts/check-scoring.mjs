// اختبار قاعدة النقاط (بند ٣ في قائمة القبول).
// التشغيل: node scripts/check-scoring.mjs
import { earnedPoints } from '../src/quiz/scoring.ts';

const cases = [
    { solved: true, attemptsUsed: 1, expected: 15, label: 'صحيحة من أول محاولة' },
    { solved: true, attemptsUsed: 2, expected: 10, label: 'صحيحة من تاني محاولة' },
    { solved: false, attemptsUsed: 1, expected: 0, label: 'غلط مع محاولة متبقية' },
    { solved: false, attemptsUsed: 2, expected: 0, label: 'غلط بعد استهلاك المحاولات' },
    { solved: true, attemptsUsed: 0, expected: 15, label: 'صفر محاولات يتحصر عند محاولة واحدة' },
    { solved: true, attemptsUsed: 9, expected: 10, label: 'قيمة كبيرة تتحصر في الحد الأدنى' },
];

let failures = 0;
for (const testCase of cases) {
    const actual = earnedPoints(testCase.solved, testCase.attemptsUsed);
    const ok = actual === testCase.expected;
    if (!ok) failures += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'} | ${testCase.label} | متوقع ${testCase.expected} | فعلي ${actual}`);
}
console.log(`\n${cases.length - failures}/${cases.length} نجحت`);
if (failures > 0) process.exitCode = 1;
