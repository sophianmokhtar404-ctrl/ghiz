import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


# Daily: اختيار المجال
rep('src/screens/Daily.tsx',
    "import { isCorrect, answerIndex } from '../data/questions';",
    "import { isCorrect, answerIndex } from '../data/questions';\nimport { CategoryPicks } from '../components/Pickers';\nimport type { CategoryId } from '../types';")

rep('src/screens/Daily.tsx',
    "    const questions = useMemo(() => buildDailyQuestions(), []);",
    "    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');\n    const questions = useMemo(() => buildDailyQuestions(todayKey(), categoryId), [categoryId]);")

rep('src/screens/Daily.tsx',
    "            await submitAttempt({ identity, dateKey: todayKey(), points: totals.current.points, totalMs: totals.current.ms });",
    "            await submitAttempt({ identity, dateKey: todayKey(), points: totals.current.points, totalMs: totals.current.ms, category: categoryId });")

rep('src/screens/Daily.tsx',
    """            {!canPlay
                ? <p className="gh-note">{phase === 'before' ? 'الأوضاع المجانية شغالة عادي من الرئيسية لحد ما المسابقة تفتح.' : 'المسابقة خلصت، بس الترتيب لسه موجود.'}</p>""",
    """            {canPlay && !playedToday && <h3 className="gh-section__title">اختار مجال الأسئلة</h3>}
            {canPlay && !playedToday && <p className="gh-section__sub">5 أسئلة من مجالك + 5 من مجالات تانية، عشان محدش يحتكر الجايزة بمجال واحد.</p>}
            {canPlay && !playedToday && <CategoryPicks value={categoryId} onChange={setCategoryId} />}

            {!canPlay
                ? <p className="gh-note">{phase === 'before' ? 'الأوضاع المجانية شغالة عادي من الرئيسية لحد ما المسابقة تفتح.' : 'المسابقة خلصت، بس الترتيب لسه موجود.'}</p>""")

# api: تمرير المجال
rep('src/competition/api.ts',
    """export async function submitAttempt(input: {
    identity: Identity;
    dateKey: string;
    points: number;
    totalMs: number;
}): Promise<{ ok: true }> {
    await post<{ ok: true }>('/attempt', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        points: input.points,
        totalMs: input.totalMs,
    });
    return { ok: true };
}""",
    """export async function submitAttempt(input: {
    identity: Identity;
    dateKey: string;
    points: number;
    totalMs: number;
    category?: string;
}): Promise<{ ok: true }> {
    await post<{ ok: true }>('/attempt', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        points: input.points,
        totalMs: input.totalMs,
        category: input.category ?? 'mixed',
    });
    return { ok: true };
}""")
