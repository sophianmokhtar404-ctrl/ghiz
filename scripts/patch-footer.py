import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:60])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


rep('src/App.tsx',
    'لا جوائز فعلية ولا مدفوعات. كل الأسئلة المعروضة 160 سؤالًا مراجَعة ومنشورة.',
    'المشاركة مجانية تمامًا ومفيش أي دفع من اللاعب. جايزة الشهر بيدفعها محمد من جيبه حسب شروط المسابقة. الأسئلة المعروضة 160 سؤالًا مراجَعة ومنشورة.')
