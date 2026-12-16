import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:60])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


rep('src/screens/Home.tsx',
    "import { Ornament } from '../components/Ornament';",
    "import { Ornament } from '../components/Ornament';\nimport { COMPETITION } from '../competition/config';\nimport { daysLeftInMonth } from '../competition/daily';")

rep('src/screens/Home.tsx',
    '        <section className="gh-modes" aria-label="أوضاع اللعب">',
    """        <Link className="gh-card gh-card--prize" to="/daily">
            <span className="gh-card__title">مسابقة الشهر: {arNumber(COMPETITION.totalMonthly)} جنيه</span>
            <span className="gh-card__blurb">
                الأول {arNumber(COMPETITION.distribution[0])} · التاني {arNumber(COMPETITION.distribution[1])} · التالت {arNumber(COMPETITION.distribution[2])} · {ar(COMPETITION.months)} شهور بس
            </span>
            <span className="gh-card__count">{ar(COMPETITION.dailyQuestions)} أسئلة كل يوم · باقي {ar(daysLeftInMonth())} يوم</span>
        </Link>

        <section className="gh-modes" aria-label="أوضاع اللعب">""")

rep('src/App.tsx',
    "import { HomeScreen } from './screens/Home';",
    "import { HomeScreen } from './screens/Home';\nimport { DailyScreen } from './screens/Daily';\nimport { AccountScreen } from './screens/Account';")

rep('src/App.tsx',
    "    { to: '/', label: 'الرئيسية' },",
    "    { to: '/', label: 'الرئيسية' },\n    { to: '/daily', label: 'مسابقة اليوم' },")

rep('src/App.tsx',
    "    '/': HomeScreen,",
    "    '/': HomeScreen,\n    '/daily': DailyScreen,\n    '/account': AccountScreen,")

css = open('src/style.css', encoding='utf-8').read()
css += """
/* كارت الجايزة وحقول الحساب */
.gh-card--prize {
    border: 1px solid rgba(243, 193, 75, 0.55);
    background: linear-gradient(180deg, rgba(243, 193, 75, 0.12), rgba(243, 193, 75, 0.03));
}

.gh-form {
    display: grid;
    gap: 12px;
    margin-bottom: 12px;
}

.gh-note--error {
    color: #ff9b9b;
}
"""
open('src/style.css', 'w', encoding='utf-8').write(css)
print('ok css')
