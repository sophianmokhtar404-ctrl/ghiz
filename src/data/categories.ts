import type { Category } from '../types';

// أهداف الأقسام كما في المواصفة. مجموعها ٥٣٠، والهدف ٨٠٠، والفارق ٢٧٠ سؤالًا
// بلا قسم، التوزيع قرار مفتوح عند محمد ولم يُطبَّق هنا.
export const CATEGORIES: Category[] = [
    { id: 'sport', name: 'رياضة', target: 120, description: 'كرة القدم والألعاب الأولمبية والرياضات الأخرى' },
    { id: 'cinema', name: 'أفلام ومسلسلات', target: 100, description: 'سينما مصرية وعالمية ومسلسلات' },
    { id: 'puzzles', name: 'ذكاء وألغاز', target: 120, description: 'ألغاز منطقية وأسئلة تفكير' },
    { id: 'proverbs', name: 'أمثال شعبية', target: 80, description: 'أمثال مصرية وعربية ومعانيها' },
    { id: 'trivia', name: 'معلومات غريبة', target: 60, description: 'حقائق غير متوقعة من العالم' },
    { id: 'dialect', name: 'تحدي اللهجة', target: 50, description: 'معاني الكلمات بين اللهجات العربية' },
];

export function categoryName(id: string): string {
    const found = CATEGORIES.find((category) => category.id === id);
    return found ? found.name : 'متنوع';
}
