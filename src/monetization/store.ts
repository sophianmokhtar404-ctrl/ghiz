// المتجر: حزم محاولات وتلميحات بالجنيه المصري.
// الدفع مش متوصل، وكل الحزم مقفولة بحالة «قريبًا». الأسعار مقترحة للعرض فقط ومش عرض بيع.

export type StorePack = {
    id: string;
    title: string;
    contents: string;
    priceEgp: number;
    status: 'قريبًا';
    note: string;
};

export const STORE_PACKS: StorePack[] = [
    { id: 'pack-small', title: 'حزمة صغيرة', contents: '٣ تلميحات', priceEgp: 10, status: 'قريبًا', note: 'سعر مقترح للعرض' },
    { id: 'pack-medium', title: 'حزمة متوسطة', contents: '١٠ تلميحات + ٢ محاولة', priceEgp: 25, status: 'قريبًا', note: 'سعر مقترح للعرض' },
    { id: 'pack-large', title: 'حزمة كبيرة', contents: '٢٥ تلميحًا + ٥ محاولات', priceEgp: 50, status: 'قريبًا', note: 'سعر مقترح للعرض' },
];

export const STORE_POLICY = 'الدفع داخل التطبيق مش متوصل في النسخة الأولى. مفيش شراء ولا استرجاع، والحزم دي عرض تصميم فقط. النقاط والمكافآت داخل اللعبة ومش بتتحول لرصيد نقدي.';
