// تجزئة بسيطة (FNV-1a 32-bit) للتحقق من الإجابة بدون تخزين فهرس الإجابة الصحيحة في التطبيق.
// ده تشويش على العميل، مش حماية حقيقية: التحقق الحقيقي محتاج سيرفر (المرحلة الجاية).
const SALT = 'ghiz:v1:';

export function fnv1a(text: string): string {
    let hash = 0x811c9dc5;
    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
}

export function hashChoice(questionId: string, choice: string): string {
    return fnv1a(`${SALT}${questionId}|${choice.trim()}`);
}

// بصمة نتيجة الجولة: تكشف تغيير النقاط يدويًا في التخزين المحلي.
export function checksumScore(playerId: string, points: number, solved: number): string {
    return fnv1a(`score:${playerId}:${points}:${solved}`);
}
