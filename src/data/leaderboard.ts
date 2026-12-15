// لوحة المتصدرين في النسخة الأولى: بيانات تجريبية بالكامل.
// لا يوجد سيرفر ولا حسابات حقيقية بعد، والأسماء والنقاط هنا أمثلة للتصميم فقط.

export type LeaderRow = {
    id: string;
    name: string;
    country: string;
    points: number;
    me?: boolean;
};

export const DEMO_LEADERS: LeaderRow[] = [
    { id: 'l1', name: 'يسري', country: 'مصر', points: 1135550 },
    { id: 'l2', name: 'مؤمن', country: 'مصر', points: 681670 },
    { id: 'l3', name: 'سلمى', country: 'المغرب', points: 542300 },
    { id: 'l4', name: 'خالد', country: 'السعودية', points: 498120 },
    { id: 'l5', name: 'نور', country: 'مصر', points: 421900 },
    { id: 'l6', name: 'يوسف', country: 'الأردن', points: 377640 },
    { id: 'l7', name: 'ريم', country: 'الإمارات', points: 305880 },
    { id: 'l8', name: 'طارق', country: 'تونس', points: 288400 },
];

export const LEADER_NOTE = 'بيانات تجريبية للتصميم فقط: لا حسابات ولا سيرفر في النسخة الأولى.';

export type CountryRow = { country: string; players: number; points: number };

export function byCountry(rows: LeaderRow[]): CountryRow[] {
    const map = new Map<string, CountryRow>();
    for (const row of rows) {
        const current = map.get(row.country) ?? { country: row.country, players: 0, points: 0 };
        map.set(row.country, { country: row.country, players: current.players + 1, points: current.points + row.points });
    }
    return Array.from(map.values()).sort((a, b) => b.points - a.points);
}
