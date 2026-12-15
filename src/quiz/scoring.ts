// قواعد الجولة والنقاط في مكان واحد، بدون أي استيراد، عشان تتنفذ في اختبار Node مباشرة.
export const MAX_ATTEMPTS_PER_QUESTION = 2;
export const POINTS_PER_CORRECT = 10;
export const POINTS_PER_ATTEMPT_SAVED = 5;
export const STARTING_HINTS = 3;

// ١٠ نقاط للإجابة الصحيحة، و٥ لكل محاولة متبقية. الغلط أو انتهاء الوقت = صفر.
export function earnedPoints(solved: boolean, attemptsUsed: number): number {
    if (!solved) return 0;
    const used = Math.max(1, Math.min(MAX_ATTEMPTS_PER_QUESTION, attemptsUsed));
    const saved = MAX_ATTEMPTS_PER_QUESTION - used;
    return POINTS_PER_CORRECT + saved * POINTS_PER_ATTEMPT_SAVED;
}
