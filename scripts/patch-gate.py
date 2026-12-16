import sys

p = 'server/worker.js'
s = open(p, encoding='utf-8').read()


def rep(old, new):
    global s
    if old not in s:
        print('MISS', old[:70]); sys.exit(1)
    s = s.replace(old, new, 1)


rep("""const VALID_PHONE = /^01[0125][0-9]{8}$/;
const VALID_DATE = /^\\d{4}-\\d{2}-\\d{2}$/;""",
    """const VALID_PHONE = /^01[0125][0-9]{8}$/;
const VALID_DATE = /^\\d{4}-\\d{2}-\\d{2}$/;
// بوابة تجربة: مفتاح محاولة بيبدأ بـSANDBOX- ومستحيل يتولد من تاريخ حقيقي (YYYY-MM-DD).
const SANDBOX_PREFIX = 'SANDBOX-';
const TEST_NAME = /(تجربة|اختبار|sandbox|test)/i;
const GATE_TTL_MS = 24 * 60 * 60 * 1000;
const GATE_MAX_ATTEMPTS = 30;

function isSandboxDate(dateKey) {
    return dateKey.startsWith(SANDBOX_PREFIX);
}

function isTestRow(row) {
    return Boolean(row && (row.test === true || TEST_NAME.test(String(row.name || ''))));
}

function adminOk(request, env) {
    const token = request.headers.get('x-admin-token') || '';
    return Boolean(env.ADMIN_TOKEN) && token === env.ADMIN_TOKEN;
}

async function listKeys(env, prefix) {
    const names = [];
    let cursor;
    for (let i = 0; i < 20; i += 1) {
        const page = await env.GHIZ.list({ prefix, cursor });
        for (const key of page.keys) names.push(key.name);
        if (page.list_complete) break;
        cursor = page.cursor;
    }
    return names;
}

async function purgeTestData(env) {
    const deleted = [];
    for (const prefix of ['sb:', 'board:SANDBOX', 'attempt:SANDBOX', 'gate:']) {
        for (const name of await listKeys(env, prefix)) {
            await env.GHIZ.delete(name);
            deleted.push(name);
        }
    }
    // لاعيبة التجربة من الترتيب الحقيقي
    const removedPlayers = [];
    for (const boardKey of await listKeys(env, 'board:')) {
        if (!/^board:\\d{4}-\\d{2}$/.test(boardKey)) continue;
        const board = (await env.GHIZ.get(boardKey, 'json')) || {};
        let changed = false;
        for (const [playerId, row] of Object.entries(board)) {
            if (!isTestRow(row)) continue;
            delete board[playerId];
            changed = true;
            removedPlayers.push(playerId);
            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (identity && identity.phone) {
                await env.GHIZ.delete(`player:${identity.phone}`);
                await env.GHIZ.delete(`bonus:${boardKey.slice(6)}:${playerId}`);
            }
            await env.GHIZ.delete(`id:${playerId}`);
        }
        if (changed) await env.GHIZ.put(boardKey, JSON.stringify(board));
    }
    // غرف التجربة
    for (const roomKey of await listKeys(env, 'room:')) {
        const room = await env.GHIZ.get(roomKey, 'json');
        if (!room) continue;
        const names = Object.values(room.members || {});
        if (names.some((name) => TEST_NAME.test(String(name)))) {
            await env.GHIZ.delete(roomKey);
            deleted.push(roomKey);
        }
    }
    for (const rboardKey of await listKeys(env, 'rboard:')) {
        const board = (await env.GHIZ.get(rboardKey, 'json')) || {};
        const kept = {};
        let changed = false;
        for (const [playerId, row] of Object.entries(board)) {
            if (isTestRow(row)) { changed = true; continue; }
            kept[playerId] = row;
        }
        if (changed) await env.GHIZ.put(rboardKey, JSON.stringify(kept));
    }
    return { deletedKeys: deleted.length, removedPlayers: removedPlayers.length };
}

async function gateState(env) {
    const gate = await env.GHIZ.get('gate:state', 'json');
    if (!gate) return { open: false, reason: 'never_opened' };
    const expired = Date.now() > Number(gate.expiresAt || 0);
    const usedUp = Number(gate.attempts || 0) >= Number(gate.max || GATE_MAX_ATTEMPTS);
    if (expired || usedUp) return { open: false, reason: expired ? 'expired' : 'attempts', ...gate };
    return { open: true, ...gate };
}""")

# سجل اللاعب: علامة اختبار
rep("""            await env.GHIZ.put(`player:${phone}`, JSON.stringify(player));""",
    """            const sandboxPlayer = Boolean(body && body.sandbox) && (await gateState(env)).open;
            if (sandboxPlayer) {
                player.test = true;
                player.sandbox = true;
            }
            await env.GHIZ.put(`player:${phone}`, JSON.stringify(player));""")

# المحاولة: مسار تجربة منفصل
rep("""            if (!playerId || !secret || !VALID_DATE.test(dateKey)) return json({ error: 'bad_request' }, 400, origin);""",
    """            const sandbox = isSandboxDate(dateKey);
            if (!playerId || !secret || (!VALID_DATE.test(dateKey) && !sandbox)) return json({ error: 'bad_request' }, 400, origin);""")

rep("""            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (!identity || identity.secret !== secret) return json({ error: 'auth' }, 403, origin);

            const month = dateKey.slice(0, 7);
            const dayKey = `attempt:${month}:${playerId}:${dateKey}`;""",
    """            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (!identity || identity.secret !== secret) return json({ error: 'auth' }, 403, origin);

            if (sandbox) {
                const gate = await gateState(env);
                if (!gate.open) return json({ error: 'gate_closed', reason: gate.reason }, 403, origin);
                const sbKey = `sb:attempt:${playerId}:${dateKey}`;
                if (await env.GHIZ.get(sbKey)) return json({ error: 'already_played' }, 409, origin);
                await env.GHIZ.put(sbKey, JSON.stringify({ points, totalMs, dateKey, at: new Date().toISOString() }));
                const next = Number(gate.attempts || 0) + 1;
                await env.GHIZ.put('gate:state', JSON.stringify({ ...gate, attempts: next }));
                return json({ ok: true, sandbox: true, attempts: next, max: gate.max }, 200, origin);
            }

            const month = dateKey.slice(0, 7);
            const dayKey = `attempt:${month}:${playerId}:${dateKey}`;""")

# الترتيب: استبعاد صفوف التجربة دائمًا
rep("""            const board = (await env.GHIZ.get(`board:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs, days: row.days }))""",
    """            const board = (await env.GHIZ.get(`board:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .filter((row) => !isTestRow(row))
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs, days: row.days }))""")

rep("""            const board = (await env.GHIZ.get(`rboard:${code}:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs }))""",
    """            const board = (await env.GHIZ.get(`rboard:${code}:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .filter((row) => !isTestRow(row))
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs }))""")

# مسارات البوابة والإدارة
rep("""        if (url.pathname === '/register' && request.method === 'POST') {""",
    """        if (url.pathname === '/gate/status' && request.method === 'GET') {
            const gate = await gateState(env);
            return json({ open: gate.open, reason: gate.reason || null, expiresAt: gate.expiresAt || null, attempts: gate.attempts || 0, max: gate.max || GATE_MAX_ATTEMPTS }, 200, origin);
        }

        if (url.pathname === '/gate/open' && request.method === 'POST') {
            if (!adminOk(request, env)) return json({ error: 'auth' }, 403, origin);
            const body = await request.json().catch(() => null);
            const max = Math.min(200, Math.max(1, Number((body && body.maxAttempts) || GATE_MAX_ATTEMPTS)));
            const gate = { openedAt: Date.now(), expiresAt: Date.now() + GATE_TTL_MS, attempts: 0, max };
            await env.GHIZ.put('gate:state', JSON.stringify(gate), { expirationTtl: Math.floor(GATE_TTL_MS / 1000) });
            return json({ open: true, ...gate }, 200, origin);
        }

        if (url.pathname === '/gate/close' && request.method === 'POST') {
            if (!adminOk(request, env)) return json({ error: 'auth' }, 403, origin);
            await env.GHIZ.delete('gate:state');
            return json({ open: false }, 200, origin);
        }

        if (url.pathname === '/admin/purge' && request.method === 'POST') {
            if (!adminOk(request, env)) return json({ error: 'auth' }, 403, origin);
            const result = await purgeTestData(env);
            return json({ ok: true, ...result }, 200, origin);
        }

        if (url.pathname === '/register' && request.method === 'POST') {""")

# مهمة مجدولة: تنضيف تلقائي قبل الافتتاح
rep("""        return json({ error: 'not_found' }, 404, origin);
    },
};""",
    """        return json({ error: 'not_found' }, 404, origin);
    },

    // تنضيف احتياطي مجدول قبل الافتتاح (30 ديسمبر 20:00 بتوقيت القاهرة).
    async scheduled(event, env) {
        await purgeTestData(env);
    },
};""")

open(p, 'w', encoding='utf-8').write(s)
print('patched worker, lines:', len(s.splitlines()))
