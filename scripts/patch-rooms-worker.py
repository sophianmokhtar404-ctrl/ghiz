import sys

p = 'server/worker.js'
s = open(p, encoding='utf-8').read()

helpers = '''
function roomCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    for (const byte of bytes) out += alphabet[byte % alphabet.length];
    return out;
}
'''
if 'function roomCode()' not in s:
    s = s.replace('function newId() {', helpers + '\nfunction newId() {', 1)

rooms = """
        if (url.pathname === '/room' && request.method === 'POST') {
            const body = await request.json().catch(() => null);
            const playerId = String((body && body.playerId) || '');
            const secret = String((body && body.secret) || '');
            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (!identity || identity.secret !== secret) return json({ error: 'auth' }, 403, origin);

            const code = roomCode();
            const room = {
                code,
                ownerId: playerId,
                category: String((body && body.category) || 'mixed').slice(0, 20),
                mode: (body && body.mode) === 'live' ? 'live' : 'async',
                startAt: String((body && body.startAt) || '').slice(0, 30),
                createdAt: new Date().toISOString(),
                members: { [playerId]: identity.name },
            };
            await env.GHIZ.put(`room:${code}`, JSON.stringify(room));
            return json({ room }, 200, origin);
        }

        if (url.pathname === '/room/join' && request.method === 'POST') {
            const body = await request.json().catch(() => null);
            const playerId = String((body && body.playerId) || '');
            const secret = String((body && body.secret) || '');
            const code = String((body && body.code) || '').toUpperCase();
            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (!identity || identity.secret !== secret) return json({ error: 'auth' }, 403, origin);
            const room = await env.GHIZ.get(`room:${code}`, 'json');
            if (!room) return json({ error: 'not_found' }, 404, origin);
            if (Object.keys(room.members).length >= 8 && !room.members[playerId]) return json({ error: 'full' }, 409, origin);
            room.members[playerId] = identity.name;
            await env.GHIZ.put(`room:${code}`, JSON.stringify(room));
            return json({ room }, 200, origin);
        }

        if (url.pathname === '/room' && request.method === 'GET') {
            const code = (url.searchParams.get('code') || '').toUpperCase();
            if (!/^[A-Z0-9]{6}$/.test(code)) return json({ error: 'code' }, 400, origin);
            const room = await env.GHIZ.get(`room:${code}`, 'json');
            if (!room) return json({ error: 'not_found' }, 404, origin);
            return json({ room }, 200, origin);
        }

        if (url.pathname === '/roomboard' && request.method === 'GET') {
            const code = (url.searchParams.get('code') || '').toUpperCase();
            const month = url.searchParams.get('month') || '';
            if (!/^[A-Z0-9]{6}$/.test(code) || !/^[0-9]{4}-[0-9]{2}$/.test(month)) return json({ error: 'params' }, 400, origin);
            const board = (await env.GHIZ.get(`rboard:${code}:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs }))
                .sort((a, b) => (b.points - a.points) || (a.totalMs - b.totalMs));
            return json({ code, month, count: rows.length, rows }, 200, origin);
        }

"""
anchor = "        if (url.pathname === '/leaderboard' && request.method === 'GET') {"
if '/roomboard' not in s:
    if anchor not in s:
        print('MISS anchor')
        sys.exit(1)
    s = s.replace(anchor, rooms + anchor, 1)

old = """            board[playerId] = entry;
            await env.GHIZ.put(boardKey, JSON.stringify(board));
            return json({ ok: true, entry }, 200, origin);"""
new = """            board[playerId] = entry;
            await env.GHIZ.put(boardKey, JSON.stringify(board));

            const roomCodeValue = String((body && body.roomCode) || '').toUpperCase();
            if (/^[A-Z0-9]{6}$/.test(roomCodeValue)) {
                const room = await env.GHIZ.get(`room:${roomCodeValue}`, 'json');
                if (room) {
                    room.members[playerId] = identity.name;
                    await env.GHIZ.put(`room:${roomCodeValue}`, JSON.stringify(room));
                    const rboardKey = `rboard:${roomCodeValue}:${month}`;
                    const rboard = (await env.GHIZ.get(rboardKey, 'json')) || {};
                    rboard[playerId] = { name: identity.name, points: points, totalMs: totalMs };
                    await env.GHIZ.put(rboardKey, JSON.stringify(rboard));
                }
            }

            return json({ ok: true, entry }, 200, origin);"""
if old in s:
    s = s.replace(old, new, 1)
else:
    print('note: attempt block already patched')

open(p, 'w', encoding='utf-8').write(s)
print('ok worker rooms')
