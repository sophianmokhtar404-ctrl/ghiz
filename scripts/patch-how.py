import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


# الشروط: جملة الجايزة + بند الغرف
rep('src/screens/Rules.tsx',
    """        <p className="gh-section__sub">مسودة شروط للنسخة الأولى، وتحتاج مراجعة قانونية قبل الإعلان.</p>
""",
    """        <p className="gh-section__sub">مسودة شروط للنسخة الأولى، وتحتاج مراجعة قانونية قبل الإعلان.</p>

        <div className="gh-notice">
            <p className="gh-notice__title">الجايزة</p>
            <p className="gh-notice__body">الجائزة يقدمها محمد طنطاوي، مالك التطبيق، من ماله الخاص. اللعب مجاني بالكامل، ومفيش أي مبلغ بيتدفع للدخول أو للمشاركة.</p>
        </div>
""")

rep('src/screens/Rules.tsx',
    """            <li>الترتيب بيتصفّر أول كل شهر. جايزة الشهر بتتحدد بنقاط الشهر نفسه فقط.</li>""",
    """            <li>الترتيب بيتصفّر أول كل شهر. جايزة الشهر بتتحدد بنقاط الشهر نفسه فقط.</li>
            <li>غرف الأصحاب (لحد ٨ لاعبين) مش مسابقة منفصلة ومش بتضاعف النقط: الغرفة بتجمع محاولات اللاعبين اليومية في ترتيب لوحده للعرض بس، والفايز بيتحدد من الترتيب الشهري العام.</li>""")

# راوت وصفحة «إزاي بتشتغل اللعبة»
rep('src/App.tsx',
    "import { RoomScreen } from './screens/Room';",
    "import { RoomScreen } from './screens/Room';\nimport { HowScreen } from './screens/How';")
rep('src/App.tsx',
    "    '/room': RoomScreen,",
    "    '/room': RoomScreen,\n    '/how': HowScreen,")

# لينك من الرئيسية
rep('src/screens/Home.tsx',
    """        <Link className="gh-btn gh-btn--ghost" to="/status">حالة قائمة القبول (12 بند)</Link>""",
    """        <Link className="gh-btn gh-btn--ghost" to="/how">إزاي بتشتغل اللعبة؟</Link>
        <Link className="gh-btn gh-btn--ghost" to="/status">حالة قائمة القبول (12 بند)</Link>""")
