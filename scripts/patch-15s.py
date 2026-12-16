import sys


def rep(path, old, new, count=1):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:60])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, count))
    print('ok', path)


rep('src/competition/config.ts', 'questionSeconds: 30,', 'questionSeconds: 15,\n    attemptsPerQuestion: 1,')

# نصوص الصفحات
NEW = 'لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولة واحدة. لو الوقت خلص السؤال بيتحسب غلط وبينتقل للي بعده تلقائيًا.'
rep('src/screens/How.tsx',
    '<li>لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولتين. الإجابة الصحيحة من أول محاولة بتاخد نقاط السؤال كاملة، ومن تاني محاولة نصها.</li>',
    '<li>' + NEW + '</li>')
rep('src/screens/Rules.tsx',
    '<li>لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولتين. الإجابة الصحيحة من أول محاولة بتاخد نقاط السؤال كاملة، ومن تاني محاولة نصها.</li>',
    '<li>' + NEW + '</li>')
rep('src/screens/Daily.tsx',
    '<li>لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولتين. من أول محاولة نقطتين كاملتين، من التانية النص.</li>',
    '<li>' + NEW + '</li>')

# محاولة واحدة في الأسئلة اليومية + انتقال تلقائي عند انتهاء الوقت
rep('src/screens/Daily.tsx',
    """    const totals = useRef({ points: 0, ms: 0 });""",
    """    const totals = useRef({ points: 0, ms: 0 });
    const timedOut = useRef(false);""")

rep('src/screens/Daily.tsx',
    """        if (secondsLeft <= 0) {
            resolve(false, wrong.length + 1);
            return;
        }""",
    """        if (secondsLeft <= 0) {
            timedOut.current = true;
            resolve(false, 1);
            return;
        }""")

rep('src/screens/Daily.tsx',
    """        const nextWrong = [...wrong, choice];
        setWrong(nextWrong);
        if (nextWrong.length >= 2) resolve(false, nextWrong.length);""",
    """        setWrong([choice]);
        resolve(false, 1);""")

rep('src/screens/Daily.tsx',
    """    const claimSubscribeBonus = async () => {""",
    """    useEffect(() => {
        if (!timedOut.current || resolved === null) return;
        const id = setTimeout(() => {
            timedOut.current = false;
            next();
        }, 1400);
        return () => clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resolved]);

    const claimSubscribeBonus = async () => {""")

rep('src/screens/Daily.tsx',
    """<span className="gh-meta__item">محاولات: {ar(Math.max(1, 2 - wrong.length))}</span>""",
    """<span className="gh-meta__item">محاولة واحدة</span>""")

rep('src/screens/Daily.tsx',
    """        setWrong([]);
        setResolved(null);
        setSecondsLeft(COMPETITION.questionSeconds);
        setSubmitState('idle');""",
    """        setWrong([]);
        setResolved(null);
        timedOut.current = false;
        setSecondsLeft(COMPETITION.questionSeconds);
        setSubmitState('idle');""")

# ملف الشروط
rep('docs/شروط-المسابقة.md',
    '- لكل سؤال 30 ثانية ومحاولتين. الإجابة الصحيحة من أول محاولة بتاخد نقاط السؤال كاملة، ومن تاني محاولة نص النقاط.',
    '- لكل سؤال 15 ثانية ومحاولة واحدة بس. لو الوقت خلص السؤال بيتحسب غلط والتطبيق بينتقل للسؤال اللي بعده تلقائيًا.\n- مجموع وقت إجابات اللاعب بيتخزن على السيرفر، وبيستخدم للفصل في حالة التعادل.')
