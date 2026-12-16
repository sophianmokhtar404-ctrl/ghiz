import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


# 1) نصوص البانر حسب المرحلة
phase = open('src/competition/phase.ts', encoding='utf-8').read()
phase += """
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
            title: 'المسابقة خلصت',
            blurb: '٣ شهور يناير – مارس ٢٠٢٧ خلصوا. شكرًا لكل اللي شارك.',
            note: 'النقط والترتيب لسه ظاهرين للمراجعة',
        };
    }
    return {
        title: `جايزة الشهر ${COMPETITION.totalMonthly} جنيه`,
        blurb: `الأول ${COMPETITION.distribution[0]} · التاني ${COMPETITION.distribution[1]} · التالت ${COMPETITION.distribution[2]}`,
        note: `٣ شهور: يناير – مارس ٢٠٢٧ · المشاركة مجانية تمامًا`,
    };
}
"""
open('src/competition/phase.ts', 'w', encoding='utf-8').write(phase)
print('ok phase.ts')

# 2) Daily: بانر ومرحلة
rep('src/screens/Daily.tsx',
    "import { buildDailyQuestions, daysLeftInMonth, pointsFor } from '../competition/daily';",
    "import { buildDailyQuestions, pointsFor } from '../competition/daily';\nimport { bannerText, phaseFor } from '../competition/phase';")

rep('src/screens/Daily.tsx',
    """    if (stage === 'intro') {
        return <div className="gh-screen">
            <h2 className="gh-section__title">مسابقة اليوم</h2>
            <p className="gh-section__sub">{todayLabel()}، محاولة واحدة في اليوم</p>

            <div className="gh-card gh-card--prize">
                <span className="gh-card__title">جايزة الشهر {arNumber(COMPETITION.totalMonthly)} جنيه</span>
                <span className="gh-card__blurb">
                    الأول {arNumber(COMPETITION.distribution[0])} · التاني {arNumber(COMPETITION.distribution[1])} · التالت {arNumber(COMPETITION.distribution[2])}
                </span>
                <span className="gh-note">{ar(COMPETITION.months)} شهور بس، والمشاركة مجانية تمامًا.</span>
            </div>

            {playedToday""",
    """    if (stage === 'intro') {
        const phase = phaseFor(todayKey());
        const banner = bannerText(phase, todayKey());
        const canPlay = phase === 'opening' || phase === 'cash';
        return <div className="gh-screen">
            <h2 className="gh-section__title">مسابقة اليوم</h2>
            <p className="gh-section__sub">{todayLabel()}، محاولة واحدة في اليوم</p>

            <div className="gh-card gh-card--prize">
                <span className="gh-card__title">{banner.title}</span>
                <span className="gh-card__blurb">{banner.blurb}</span>
                <span className="gh-note">{banner.note}</span>
            </div>

            {!canPlay
                ? <p className="gh-note">{phase === 'before' ? 'الأوضاع المجانية شغالة عادي من الرئيسية لحد ما المسابقة تفتح.' : 'المسابقة خلصت، بس الترتيب لسه موجود.'}</p>
                : playedToday""")

rep('src/screens/Daily.tsx',
    """                : <button type="button" className="gh-btn gh-btn--gold" onClick={start}>ابدأ أسئلة النهاردة</button>}""",
    """                : <button type="button" className="gh-btn gh-btn--gold" onClick={start}>ابدأ أسئلة النهاردة</button>}
            {!canPlay && <Link className="gh-btn gh-btn--ghost" to="/leaders">شوف الترتيب</Link>}""")

rep('src/screens/Daily.tsx',
    "import { todayLabel } from '../data/daily';",
    "import { todayKey, todayLabel } from '../data/daily';")
