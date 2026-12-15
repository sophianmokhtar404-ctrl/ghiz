// مكانات الإعلانات: واجهة وإعدادات في مكان واحد، بدون أي مزوّد حقيقي وبدون أي مفاتيح.
// لما نختار مزوّد (AdMob أو Unity)، الربط بيحصل من هنا بس.

export type AdFormat = 'banner' | 'rewarded' | 'sponsor';

export type AdSlotId =
    | 'home_banner'
    | 'rewarded_attempt'
    | 'rewarded_hint'
    | 'sponsor_card'
    | 'store_banner';

export type AdSlot = {
    id: AdSlotId;
    format: AdFormat;
    placement: string;
    label: string;
    note: string;
};

export const AD_CONFIG = {
    // 'none' معناها إن كل مكانات الإعلانات معروضة كمكان محجوز بدون أي مزوّد.
    provider: 'none' as 'none' | 'admob' | 'unity',
    testMode: true,
    // مفيش أي جمع بيانات لأغراض إعلانية قبل موافقة صريحة من المستخدم.
    consentRequired: true,
    consentPolicy: 'لا نجمع بيانات لأغراض إعلانية قبل موافقة صريحة، ولا نمرر أي بيانات شخصية لمزوّد الإعلانات.',
} as const;

export const AD_SLOTS: AdSlot[] = [
    { id: 'home_banner', format: 'banner', placement: 'الرئيسية', label: 'بانر الرئيسية', note: 'مكان بانر ثابت تحت أوضاع اللعب.' },
    { id: 'rewarded_attempt', format: 'rewarded', placement: 'شاشة السؤال', label: 'فيديو مكافأة: محاولة زيادة', note: 'بيتفتح لما اللاعب يطلب محاولة إضافية.' },
    { id: 'rewarded_hint', format: 'rewarded', placement: 'شاشة السؤال', label: 'فيديو مكافأة: تلميح', note: 'بيتفتح لما اللاعب يطلب تلميح إضافي.' },
    { id: 'sponsor_card', format: 'sponsor', placement: 'الرئيسية والجوائز', label: 'كارت الراعي', note: 'كارت راعٍ دائم، فاضي لحد ما يتم اتفاق.' },
    { id: 'store_banner', format: 'banner', placement: 'المتجر', label: 'بانر المتجر', note: 'مكان بانر في صفحة المتجر.' },
];

export function slot(id: AdSlotId): AdSlot {
    const found = AD_SLOTS.find((item) => item.id === id);
    if (!found) throw new Error(`مكان إعلان غير معروف: ${id}`);
    return found;
}

// المكافأة المسموحة من الإعلان: محاولة أو تلميح فقط، ومفيش أي قيمة نقدية.
export function rewardedGrant(id: 'rewarded_attempt' | 'rewarded_hint'): { kind: 'attempt' | 'hint'; amount: number } {
    return id === 'rewarded_attempt' ? { kind: 'attempt', amount: 1 } : { kind: 'hint', amount: 1 };
}

export function adsAvailable(): boolean {
    return AD_CONFIG.provider !== 'none';
}
