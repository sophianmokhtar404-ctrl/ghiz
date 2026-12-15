import type { Category } from '../types';
import { QUESTIONS } from './questions';

// أهداف الأقسام بعد قرار محمد بتوزيع الـ270 سؤالًا (15 ديسمبر 2026).
// المجموع 800 سؤالًا بالضبط.
export const CATEGORIES: Category[] = [
    { id: 'sport', name: 'رياضة', target: 150, description: 'كرة القدم والألعاب الأولمبية والرياضات الأخرى' },
    { id: 'cinema', name: 'أفلام ومسلسلات', target: 140, description: 'سينما مصرية وعالمية ومسلسلات' },
    { id: 'puzzles', name: 'ذكاء وألغاز', target: 160, description: 'ألغاز منطقية وأسئلة تفكير' },
    { id: 'proverbs', name: 'أمثال شعبية', target: 120, description: 'أمثال مصرية وعربية ومعانيها' },
    { id: 'trivia', name: 'معلومات غريبة', target: 120, description: 'حقائق غير متوقعة من العالم' },
    { id: 'dialect', name: 'تحدي اللهجة', target: 110, description: 'معاني الكلمات بين اللهجات العربية' },
    // قسم جديد (قرار محمد، 15 ديسمبر 2026): معلومات دينية قاطعة بمصدر قطعي، بدون فتوى ولا خلاف فقهي.
    // ما يظهرش في الواجهة غير لما يكون فيه أسئلة فعلًا.
    { id: 'religion', name: 'ديني', target: 100, description: 'معلومات دينية قاطعة بمصدر موثّق' },
];

// الأقسام اللي بتظهر للمستخدم: بس اللي فيها أسئلة فعلية.
export function visibleCategories(): Category[] {
    return CATEGORIES.filter((category) => QUESTIONS.some((question) => question.category === category.id));
}

export function categoryName(id: string): string {
    const found = CATEGORIES.find((category) => category.id === id);
    return found ? found.name : 'متنوع';
}
