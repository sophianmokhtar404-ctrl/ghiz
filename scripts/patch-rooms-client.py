import sys


def rep(path, old, new):
    s = open(path, encoding='utf-8').read()
    if old not in s:
        print('MISS', path, old[:70])
        sys.exit(1)
    open(path, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ok', path)


# api: كود الغرفة
rep('src/competition/api.ts',
    """    totalMs: number;
    category?: string;
}): Promise<{ ok: true }> {
    await post<{ ok: true }>('/attempt', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        points: input.points,
        totalMs: input.totalMs,
        category: input.category ?? 'mixed',
    });""",
    """    totalMs: number;
    category?: string;
    roomCode?: string | null;
}): Promise<{ ok: true }> {
    await post<{ ok: true }>('/attempt', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        points: input.points,
        totalMs: input.totalMs,
        category: input.category ?? 'mixed',
        roomCode: input.roomCode ?? '',
    });""")

# Daily: تمرير الغرفة + لينك ترتيبها
rep('src/screens/Daily.tsx',
    "import { markPlayed, playedTodayLocally, useIdentity } from '../competition/store';",
    "import { markPlayed, playedTodayLocally, useIdentity } from '../competition/store';\nimport { getRoomCode } from '../competition/rooms';")

rep('src/screens/Daily.tsx',
    "            await submitAttempt({ identity, dateKey: todayKey(), points: totals.current.points, totalMs: totals.current.ms, category: categoryId });",
    "            await submitAttempt({ identity, dateKey: todayKey(), points: totals.current.points, totalMs: totals.current.ms, category: categoryId, roomCode: getRoomCode() });")

rep('src/screens/Daily.tsx',
    """            <div className="gh-actions">
                <Link className="gh-btn gh-btn--gold" to="/leaders">ترتيب الشهر</Link>""",
    """            <div className="gh-actions">
                {getRoomCode() && <Link className="gh-btn gh-btn--gold" to="/room">ترتيب الغرفة</Link>}
                <Link className="gh-btn gh-btn--gold" to="/leaders">ترتيب الشهر</Link>""")

# App: route + nav
rep('src/App.tsx',
    "import { AccountScreen } from './screens/Account';",
    "import { AccountScreen } from './screens/Account';\nimport { RoomScreen } from './screens/Room';")
rep('src/App.tsx',
    "    { to: '/daily', label: 'مسابقة اليوم' },",
    "    { to: '/daily', label: 'مسابقة اليوم' },\n    { to: '/room', label: 'غرفة الأصحاب' },")
rep('src/App.tsx',
    "    '/daily': DailyScreen,",
    "    '/daily': DailyScreen,\n    '/room': RoomScreen,")
