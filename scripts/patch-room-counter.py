import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


rep('src/screens/Room.tsx',
    "        <p className=\"gh-section__sub\">{room.category === 'mixed' ? 'كل المجالات' : categoryName(room.category)} · {ar(members.length)} لاعب من {ar(8)}</p>",
    """        <p className="gh-section__sub">{room.category === 'mixed' ? 'كل المجالات' : categoryName(room.category)} · {ar(members.length)} في الغرفة</p>

        <div className="gh-card">
            <span className="gh-card__title">{ar(rows.length)} من {ar(8)} لعبوا</span>
            <span className="gh-card__blurb">كل واحد يلعب في وقته، والترتيب بيتجمع آخر اليوم. أول ما حد يخلص، اسمه بيظهر تحت.</span>
        </div>""")
