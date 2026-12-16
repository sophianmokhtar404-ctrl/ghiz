import sys


def rep(p, o, n, c=1):
    s = open(p, encoding='utf-8').read()
    if o not in s:
        print('MISS', p, o[:60]); sys.exit(1)
    open(p, 'w', encoding='utf-8').write(s.replace(o, n, c)); print('ok', p)


# 1) إعدادات: وقت السؤال حسب الصعوبة
rep('src/competition/config.ts',
    """    questionSeconds: 15,
    attemptsPerQuestion: 1,""",
    """    attemptsPerQuestion: 1,""")

rep('src/competition/config.ts',
    """// نقاط السؤال حسب صعوبته، لو اتحل من أول محاولة. من تاني محاولة: النص.""",
    """// وقت السؤال بالثواني حسب صعوبته: 10 للسهل والمتوسط، و15 لفوق المتوسط والصعب.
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

// نقاط السؤال حسب صعوبته، لو اتحل من أول محاولة. من تاني محاولة: النص.""")

# 2) مسابقة اليوم: وقت لكل سؤال حسب صعوبته + تسجيل الأوقات
rep('src/screens/Daily.tsx',
    "import { COMPETITION } from '../competition/config';",
    "import { COMPETITION, secondsForDifficulty } from '../competition/config';")

rep('src/screens/Daily.tsx',
    "    const [secondsLeft, setSecondsLeft] = useState(COMPETITION.questionSeconds);",
    "    const [secondsLeft, setSecondsLeft] = useState(10);")

rep('src/screens/Daily.tsx',
    """    const totals = useRef({ points: 0, ms: 0 });
    const timedOut = useRef(false);""",
    """    const totals = useRef({ points: 0, ms: 0 });
    const timedOut = useRef(false);
    const log = useRef<{ level: string; seconds: number; usedMs: number; correct: boolean }[]>([]);""")

rep('src/screens/Daily.tsx',
    """        const gained = solved ? pointsFor(question, attemptsUsed) : 0;
        totals.current.points += gained;
        totals.current.ms += Date.now() - startedAt.current;
        setResolved(solved);""",
    """        const gained = solved ? pointsFor(question, attemptsUsed) : 0;
        const usedMs = Date.now() - startedAt.current;
        totals.current.points += gained;
        totals.current.ms += usedMs;
        log.current.push({ level: question.difficulty, seconds: secondsForDifficulty(question.difficulty), usedMs, correct: solved });
        setResolved(solved);""")

rep('src/screens/Daily.tsx',
    """        totals.current = { points: 0, ms: 0 };
        startedAt.current = Date.now();""",
    """        totals.current = { points: 0, ms: 0 };
        log.current = [];
        startedAt.current = Date.now();""")

rep('src/screens/Daily.tsx',
    """        timedOut.current = false;
        setSecondsLeft(COMPETITION.questionSeconds);
        setSubmitState('idle');""",
    """        timedOut.current = false;
        setSecondsLeft(secondsForDifficulty(questions[0]?.difficulty ?? 'سهل'));
        setSubmitState('idle');""")

rep('src/screens/Daily.tsx',
    """            await submitAttempt({ identity, dateKey: todayKey(), points: totals.current.points, totalMs: totals.current.ms, category: categoryId, roomCode: getRoomCode() });""",
    """            await submitAttempt({ identity, dateKey: todayKey(), points: totals.current.points, totalMs: totals.current.ms, category: categoryId, roomCode: getRoomCode(), times: log.current });""")

rep('src/screens/Daily.tsx',
    """        setIndex(index + 1);
        setWrong([]);
        setResolved(null);
        setSecondsLeft(COMPETITION.questionSeconds);
        startedAt.current = Date.now();""",
    """        const nextQuestion = questions[index + 1];
        setIndex(index + 1);
        setWrong([]);
        setResolved(null);
        setSecondsLeft(secondsForDifficulty(nextQuestion?.difficulty ?? 'سهل'));
        startedAt.current = Date.now();""")

# نصوص الوقت في الصفحات
TIME_TEXT = 'وقت السؤال بيتحدد من صعوبته: ١٠ ثواني للسهل والمتوسط، و١٥ ثانية لفوق المتوسط والصعب والصعب جدًا. لو الوقت خلص السؤال بيتحسب غلط وبينتقل للي بعده تلقائيًا.'
OLD_DAILY = '<li>لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولة واحدة. لو الوقت خلص السؤال بيتحسب غلط وبينتقل للي بعده تلقائيًا.</li>'
rep('src/screens/Daily.tsx', OLD_DAILY, '<li>' + TIME_TEXT + '</li>')
rep('src/screens/Rules.tsx', OLD_DAILY, '<li>' + TIME_TEXT + '</li>')
rep('src/screens/How.tsx', OLD_DAILY, '<li>' + TIME_TEXT + '</li>')

# 3) العميل: إرسال أوقات الأسئلة
rep('src/competition/api.ts',
    """    category?: string;
    roomCode?: string | null;
}): Promise<{ ok: true }> {""",
    """    category?: string;
    roomCode?: string | null;
    times?: { level: string; seconds: number; usedMs: number; correct: boolean }[];
}): Promise<{ ok: true }> {""")

rep('src/competition/api.ts',
    """        roomCode: input.roomCode ?? '',
    });""",
    """        roomCode: input.roomCode ?? '',
        times: input.times ?? [],
    });""")

# 4) السيرفر: تخزين وقت كل سؤال مع المحاولة
rep('server/worker.js',
    """            const category = String((body && body.category) || 'mixed').slice(0, 20);
            await env.GHIZ.put(dayKey, JSON.stringify({ points, totalMs, category, at: new Date().toISOString() }));""",
    """            const category = String((body && body.category) || 'mixed').slice(0, 20);
            const timesRaw = Array.isArray(body && body.times) ? body.times.slice(0, 12) : [];
            const times = timesRaw.map((item) => ({
                level: String((item && item.level) || '').slice(0, 12),
                seconds: Number((item && item.seconds) || 0),
                usedMs: Number((item && item.usedMs) || 0),
                correct: Boolean(item && item.correct),
            })).filter((item) => Number.isFinite(item.seconds) && Number.isFinite(item.usedMs) && item.usedMs >= 0 && item.usedMs <= 120000);
            await env.GHIZ.put(dayKey, JSON.stringify({ points, totalMs, category, times, at: new Date().toISOString() }));""")

# 5) الأوضاع المجانية: نفس قاعدة الوقت
rep('src/config.ts', "export const QUESTION_SECONDS = 15;", "export const QUESTION_SECONDS = 10;")
rep('src/screens/Question.tsx',
    "import { MAX_ATTEMPTS_PER_QUESTION, MODES, QUESTION_SECONDS } from '../config';",
    "import { MAX_ATTEMPTS_PER_QUESTION, MODES } from '../config';\nimport { secondsForDifficulty } from '../competition/config';")
rep('src/screens/Question.tsx', "            seconds={QUESTION_SECONDS}", "            seconds={secondsForDifficulty(question.difficulty)}")

# 6) الشروط
rep('docs/شروط-المسابقة.md',
    '- لكل سؤال 15 ثانية ومحاولة واحدة بس. لو الوقت خلص السؤال بيتحسب غلط والتطبيق بينتقل للسؤال اللي بعده تلقائيًا.',
    '- لكل سؤال محاولة واحدة بس. وقت السؤال بيتحدد من صعوبته: 10 ثواني للأسئلة السهلة والمتوسطة، و15 ثانية لفوق المتوسط والصعب والصعب جدًا. لو الوقت خلص السؤال بيتحسب غلط والتطبيق بينتقل للسؤال اللي بعده تلقائيًا.')
