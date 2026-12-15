// رفوف الإنجازات: كؤوس وألقاب بمستويات.
// في النسخة الأولى الحالة تجريبية، ولا يوجد حفظ على سيرفر.

export type Trophy = {
    id: string;
    name: string;
    icon: string;
    shelf: number;
    level: number;
    requirement: string;
};

export const TROPHIES: Trophy[] = [
    { id: 't1', name: 'الأول', icon: 'cup', shelf: 1, level: 1, requirement: 'أول جولة كاملة' },
    { id: 't2', name: 'المتفوق', icon: 'medal', shelf: 1, level: 1, requirement: '٥ إجابات صحيحة متتالية' },
    { id: 't3', name: 'البطل', icon: 'shield', shelf: 1, level: 1, requirement: 'إنهاء تحدي الجوائز' },
    { id: 't4', name: 'الأول', icon: 'cup', shelf: 2, level: 2, requirement: '١٠ إجابات صحيحة متتالية' },
    { id: 't5', name: 'المتفوق', icon: 'medal', shelf: 2, level: 2, requirement: '٢٠ سؤالًا بلا تلميح' },
    { id: 't6', name: 'البطل', icon: 'shield', shelf: 2, level: 2, requirement: '٣٠ سؤالًا بلا خطأ' },
    { id: 't7', name: 'منجز', icon: 'ribbon', shelf: 3, level: 3, requirement: '٥ جولات كاملة' },
    { id: 't8', name: 'مثابر', icon: 'star', shelf: 3, level: 3, requirement: '١٠ جولات كاملة' },
];

export type Title = { id: string; name: string; note: string };

export const TITLES: Title[] = [
    { id: 'title-1', name: 'مبتدئ', note: 'من أول جولة' },
    { id: 'title-2', name: 'باحث', note: 'بعد ١٠ إجابات صحيحة' },
    { id: 'title-3', name: 'خبير', note: 'بعد ٥٠ إجابة صحيحة' },
    { id: 'title-4', name: 'جهبز', note: 'أعلى لقب، بانتظار قواعد واضحة' },
];

export const ACHIEVEMENT_NOTE = 'الحالة هنا تجريبية في النسخة الأولى، ومفيش حفظ على سيرفر لسه.';
