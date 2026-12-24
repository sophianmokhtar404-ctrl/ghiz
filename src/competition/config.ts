// إعدادات مسابقة الجوائز الشهرية.
// كل ما يخص الميعاد والجوائز في المكان الواحد ده، عشان تغيير تاريخ البداية يبقى سطر واحد.

export const COMPETITION = {
    title: 'مسابقة جهبز الشهرية',
    // الجايزة من محمد شخصيًا: 1000 جنيه شهريًا. جولتين كاش بس (يناير وفبراير 2027).
    // مارس 2027 مفيش فيه جولة كاش: الـ1000 بتاعته جايزة مسلسل رمضان على قناة يوميات.
    totalMonthly: 1000,
    distribution: [500, 300, 200],
    months: 2,
    // التواريخ متفق عليها مع محمد (16 ديسمبر 2026)، وبتوقيت القاهرة:
    // ليلة الافتتاح 31 ديسمبر 2026 (نقط بس)، والمسابقة بفلوس 1 يناير - 28 فبراير 2027.
    startDate: '2026-12-31',
    dailyQuestions: 10,
    attemptsPerDay: 1,
    attemptsPerQuestion: 1,
    subscribeUrl: 'https://www.youtube.com/@Yawmiat_eg?sub_confirmation=1',
    subscribeBonus: 50,
    timezone: 'Africa/Cairo',
} as const;

// وقت السؤال بالثواني حسب صعوبته: 10 للسهل والمتوسط، و15 لفوق المتوسط والصعب.
export const SECONDS_BY_DIFFICULTY: Record<string, number> = {
    'سهل': 10,
    'متوسط': 10,
    'فوق المتوسط': 15,
    'صعب': 15,
    'صعب جدًا': 15,
};

export function secondsForDifficulty(level: string): number {
    return SECONDS_BY_DIFFICULTY[level] ?? 10;
}

// نقاط السؤال حسب صعوبته، لو اتحل من أول محاولة. من تاني محاولة: النص.
export const POINTS_BY_DIFFICULTY: Record<string, number> = {
    'سهل': 10,
    'متوسط': 15,
    'فوق المتوسط': 20,
    'صعب': 25,
    'صعب جدًا': 30,
};

// توزيع أسئلة اليوم (قرار محمد، 17 ديسمبر 2026): أصعب من الأول، وبيفضل فيه تدرّج.
// 3 سهل + 4 متوسط + 2 فوق المتوسط + 1 صعب = 10 أسئلة، ومنها 3 بس (30%) وقتها 15 ثانية.
// «صعب جدًا» متشال من توزيع اليوم اليومي عمدًا: بطيء في التوليد وتقيل على اللاعب الجديد.
export const DAILY_MIX: { level: string; count: number }[] = [
    { level: 'سهل', count: 3 },
    { level: 'متوسط', count: 4 },
    { level: 'فوق المتوسط', count: 2 },
    { level: 'صعب', count: 1 },
];
