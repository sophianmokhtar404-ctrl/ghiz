// مراحل المسابقة. التواريخ متفق عليها مع محمد (16 ديسمبر 2026):
// ليلة 31 ديسمبر 2026: افتتاح بالنقط والليدربورد بس، من غير أي كاش.
// 1 يناير - 28 فبراير 2027: المسابقة بفلوس، جولتين، وكل شهر بيتصفّر.
// مارس 2027: المسابقة اليومية مستمرة من غير كاش (الجايزة اتنقلت لمسابقة رمضان).
import { COMPETITION } from './config';

export type Phase = 'before' | 'opening' | 'cash' | 'after';

export const OPENING_NIGHT = '2026-12-31';
export const CASH_START = '2027-01-01';
export const CASH_END = '2027-02-28';

export function phaseFor(dateKey: string): Phase {
    if (dateKey < OPENING_NIGHT) return 'before';
    if (dateKey === OPENING_NIGHT) return 'opening';
    if (dateKey > CASH_END) return 'after';
    return 'cash';
}

// هل النقاط دلوقتي بتتحول لجايزة فعلية؟
export function hasCashPrize(phase: Phase): boolean {
    return phase === 'cash';
}

// عدد الأيام الباقية لبداية الليلة أو للمسابقة.
export function daysUntil(target: string, fromDateKey: string): number {
    const to = Date.parse(`${target}T00:00:00Z`);
    const from = Date.parse(`${fromDateKey}T00:00:00Z`);
    return Math.max(0, Math.round((to - from) / 86400000));
}

export const PRIZE_LINE = `${COMPETITION.distribution[0]} / ${COMPETITION.distribution[1]} / ${COMPETITION.distribution[2]}`;

export type BannerText = { title: string; blurb: string; note: string };

// نصوص البانر حسب المرحلة، عشان كل الشاشات تقول نفس الكلام.
export function bannerText(phase: Phase, dateKey: string): BannerText {
    if (phase === 'before') {
        return {
            title: 'المسابقة بتفتح ليلة ٣١ ديسمبر',
            blurb: 'ليلة الافتتاح: نقط وليدربورد بس، من غير أي كاش.',
            note: `باقي ${daysUntil(OPENING_NIGHT, dateKey)} يوم`,
        };
    }
    if (phase === 'opening') {
        return {
            title: 'ليلة الافتتاح',
            blurb: 'نقط وليدربورد بس الليلة دي، من غير أي كاش. الفايز بيتعلن على القناة بالاسم.',
            note: 'المسابقة بفلوس بتبدأ ١ يناير',
        };
    }
    if (phase === 'after') {
        return {
            title: 'جوائز الكاش خلصت',
            blurb: 'جوائز الكاش خلصت في فبراير ٢٠٢٧. المسابقة اليومية مستمرة من غير كاش.',
            note: 'النقط والترتيب لسه ظاهرين للمراجعة',
        };
    }
    return {
        title: `جايزة الشهر ${COMPETITION.totalMonthly} جنيه`,
        blurb: `الأول ${COMPETITION.distribution[0]} · التاني ${COMPETITION.distribution[1]} · التالت ${COMPETITION.distribution[2]}`,
        note: `جولتين: يناير وفبراير ٢٠٢٧ · المشاركة مجانية تمامًا`,
    };
}
