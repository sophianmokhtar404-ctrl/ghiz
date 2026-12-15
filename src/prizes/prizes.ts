// طبقة جوائز الرعاة: مسار مستقل تمامًا عن النقاط والمكافآت داخل اللعبة.
// لا يوجد هنا أي كود استلام أو دفع أو تحويل نقدي.
// كل جائزة تحتاج مراجعة قانونية قبل الإطلاق، وحالة كل جائزة هنا «بانتظار المراجعة».

export type PrizeKind = 'coupon' | 'gift' | 'experience';
export type LegalState = 'بانتظار المراجعة القانونية' | 'قيد المراجعة' | 'معتمدة';
export type SelectionMethod = 'سحب عشوائي موثّق' | 'أعلى نتيجة في الجولة';

export type SponsorPrize = {
    id: string;
    sponsor: string;
    title: string;
    kind: PrizeKind;
    kindLabel: string;
    description: string;
    terms: string[];
    selection: SelectionMethod;
    legal: LegalState;
    redeemableForCash: false;
    demo: true;
};

export const PRIZE_KIND_LABEL: Record<PrizeKind, string> = {
    coupon: 'قسيمة شراء',
    gift: 'هدية',
    experience: 'تجربة',
};

// جوائز توضيحية فقط، أسماء الرعاة محاكاة، ولا يمكن استلام أي شيء من هذه النسخة.
export const SPONSOR_PRIZES: SponsorPrize[] = [
    {
        id: 'prize-01',
        sponsor: 'راعٍ تجريبي، متجر إلكتروني',
        title: 'قسيمة شراء بقيمة معلنة',
        kind: 'coupon',
        kindLabel: PRIZE_KIND_LABEL.coupon,
        description: 'قسيمة شراء من متجر الراعي، تُستخدم في منتجات محددة ولفترة محددة، ولا تُصرف نقدًا ولا تُستبدل برصيد.',
        terms: [
            'القسيمة للاستخدام مرة واحدة داخل متجر الراعي فقط.',
            'لا تُحوَّل إلى نقد ولا إلى رصيد قابل للسحب.',
            'تاريخ صلاحية واضح يُعلن مع الفائزين.',
        ],
        selection: 'سحب عشوائي موثّق',
        legal: 'بانتظار المراجعة القانونية',
        redeemableForCash: false,
        demo: true,
    },
    {
        id: 'prize-02',
        sponsor: 'راعٍ تجريبي، علامة تجارية',
        title: 'هدية من منتجات الراعي',
        kind: 'gift',
        kindLabel: PRIZE_KIND_LABEL.gift,
        description: 'هدية عينية من منتجات الراعي تُسلَّم أو تُشحن للفائز، بحسب ما يعلنه الراعي في شروطه.',
        terms: [
            'الهدية عينية ولا تُقايض نقدًا.',
            'الشحن داخل النطاق الذي يحدده الراعي.',
            'الكمية المتاحة تُعلن قبل بدء المسابقة.',
        ],
        selection: 'أعلى نتيجة في الجولة',
        legal: 'بانتظار المراجعة القانونية',
        redeemableForCash: false,
        demo: true,
    },
    {
        id: 'prize-03',
        sponsor: 'راعٍ تجريبي، تجربة',
        title: 'تجربة أو دعوة من الراعي',
        kind: 'experience',
        kindLabel: PRIZE_KIND_LABEL.experience,
        description: 'تجربة أو دعوة مقدمة من الراعي، بموعد ومكان معلنين، وغير قابلة للتحويل إلى نقد.',
        terms: [
            'التجربة غير قابلة للتحويل أو البيع.',
            'الحضور شخصي ومرتبط بالاسم المسجل.',
            'تُلغى الجائزة إذا لم يتم التواصل خلال المدة المعلنة.',
        ],
        selection: 'سحب عشوائي موثّق',
        legal: 'بانتظار المراجعة القانونية',
        redeemableForCash: false,
        demo: true,
    },
];

export const CASH_POLICY = 'جوائز الرعاة مسار مستقل عن النقاط: النقاط والمكافآت داخل اللعبة تُمنح كمحاولات أو تلميحات فقط، ولا تتحول إلى رصيد نقدي قابل للسحب.';
