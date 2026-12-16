import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


rep('src/screens/Daily.tsx',
    """                <li>الترتيب بيتصفّر أول كل شهر، والنقاط بتتجمع على مدار الشهر.</li>
            </ul>""",
    """                <li>الترتيب بيتصفّر أول كل شهر، والنقاط بتتجمع على مدار الشهر.</li>
            </ul>

            <Link className="gh-btn gh-btn--ghost" to="/rules">شروط المسابقة كاملة</Link>""")

rep('src/screens/Daily.tsx',
    """            <div className="gh-actions">
                <Link className="gh-btn gh-btn--gold" to="/leaders">ترتيب الشهر</Link>
                <Link className="gh-btn gh-btn--ghost" to="/">الرئيسية</Link>
            </div>""",
    """            <div className="gh-actions">
                <Link className="gh-btn gh-btn--gold" to="/leaders">ترتيب الشهر</Link>
                <Link className="gh-btn gh-btn--ghost" to="/rules">الشروط</Link>
                <Link className="gh-btn gh-btn--ghost" to="/">الرئيسية</Link>
            </div>""")
