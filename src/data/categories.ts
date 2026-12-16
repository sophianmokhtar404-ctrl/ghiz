import type { Category } from '../types';
import { QUESTIONS } from './questions';

// أهداف الأقسام بعد قرار محمد بتوزيع الـ270 سؤالًا (15 ديسمبر 2026).
// المجموع 800 سؤالًا بالضبط.
export const CATEGORIES: Category[] = [
    { id: 'sport', name: 'رياضة', target: 110, description: 'كرة القدم والألعاب الأولمبية والرياضات الأخرى' },
    { id: 'cinema', name: 'أفلام ومسلسلات', target: 105, description: 'سينما مصرية وعالمية ومسلسلات' },
    { id: 'puzzles', name: 'ذكاء', target: 110, description: 'المنطق والأرقام والمتتاليات' },
    { id: 'proverbs', name: 'أمثال شعبية', target: 85, description: 'أمثال مصرية وعربية ومعانيها' },
    { id: 'trivia', name: 'معلومات غريبة', target: 85, description: 'حقائق غير متوقعة من العالم' },
    { id: 'dialect', name: 'تحدي اللهجة', target: 55, description: 'معاني الكلمات بين اللهجات العربية' },
    // «ألغاز» (قرار محمد، 15 ديسمبر 2026): الألغاز الكلامية الشعبية، منفصلة عن «ذكاء» المنطقي/الرقمي.
    // ما يظهرش في الواجهة غير لما يكون فيه أسئلة فعلًا.
    { id: 'riddles', name: 'ألغاز', target: 50, description: 'ألغاز كلامية شعبية' },
];

// الأقسام اللي بتظهر للمستخدم: بس اللي فيها أسئلة فعلية.
export function visibleCategories(): Category[] {
    return CATEGORIES.filter((category) => QUESTIONS.some((question) => question.category === category.id));
}

export function categoryName(id: string): string {
    const found = CATEGORIES.find((category) => category.id === id);
    return found ? found.name : 'متنوع';
}
