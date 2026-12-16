// جهبز: API الترتيب المركزي على Cloudflare Workers + KV.
// - تسجيل: اسم + موبايل، والسيرفر بيرجع معرّف وسر.
// - محاولة يومية واحدة لكل لاعب، والسيرفر هو اللي بيرفض التانية.
// - الترتيب بيتقرأ من السيرفر، ومجموع الوقت محفوظ للتعادل.

const ALLOWED_ORIGINS = [
    'https://sophianmokhtar404-ctrl.github.io',
    'http://localhost:5173',
];

function corsHeaders(origin) {
    const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    return {
        'Access-Control-Allow-Origin': allow,
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, x-gate-key, x-admin-token',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
    };
}

function json(data, status, origin) {
    return new Response(JSON.stringify(data), {
        status: status || 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(origin) },
    });
}

const VALID_PHONE = /^01[0125][0-9]{8}$/;
const VALID_DATE = /^\d{4}-\d{2}-\d{2}$/;
// بوابة تجربة: مفتاح محاولة بيبدأ بـSANDBOX- ومستحيل يتولد من تاريخ حقيقي (YYYY-MM-DD).
const SANDBOX_PREFIX = 'SANDBOX-';
const TEST_NAME = /(تجربة|اختبار|sandbox|test)/i;
const GATE_TTL_MS = 24 * 60 * 60 * 1000;
const GATE_MAX_ATTEMPTS = 30;
const AUTO_PURGE_AT = Date.parse('2026-12-30T18:00:00Z');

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

// مفتاح بوابة التجربة: أقل صلاحية من مفتاح الإدارة، بيفتح البوابة بس.
function gateKeyOk(request, env) {
    const key = request.headers.get('x-gate-key') || '';
    if (env.GATE_KEY && key === env.GATE_KEY) return true;
    return adminOk(request, env);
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
        if (!/^board:\d{4}-\d{2}$/.test(boardKey)) continue;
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
}


function roomCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    for (const byte of bytes) out += alphabet[byte % alphabet.length];
    return out;
}

function newId() {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 20);
}

export default {
    async fetch(request, env) {
        const origin = request.headers.get('Origin') || '';
        const url = new URL(request.url);

        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: corsHeaders(origin) });
        }

        // تنضيف احتياطي تلقائي: أول طلب بعد 30 ديسمبر 2026 20:00 (القاهرة) بينضف بيانات التجربة مرة واحدة.
        if (Date.now() > AUTO_PURGE_AT && !(await env.GHIZ.get('purge:auto'))) {
            await purgeTestData(env);
            await env.GHIZ.put('purge:auto', new Date().toISOString());
        }

        if (url.pathname === '/health') {
            return json({ ok: true, service: 'ghiz-api', ts: Date.now() }, 200, origin);
        }

        if (url.pathname === '/gate/status' && request.method === 'GET') {
            const gate = await gateState(env);
            return json({ open: gate.open, reason: gate.reason || null, expiresAt: gate.expiresAt || null, attempts: gate.attempts || 0, max: gate.max || GATE_MAX_ATTEMPTS }, 200, origin);
        }

        if (url.pathname === '/gate/open' && request.method === 'POST') {
            if (!gateKeyOk(request, env)) return json({ error: 'auth' }, 403, origin);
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
            const body = await request.json().catch(() => null);
            const result = await purgeTestData(env);
            const explicit = Array.isArray(body && body.ids) ? body.ids.map((id) => String(id)).slice(0, 50) : [];
            let removedById = 0;
            for (const playerId of explicit) {
                if (!playerId) continue;
                for (const boardKey of await listKeys(env, 'board:')) {
                    if (!/^board:\d{4}-\d{2}$/.test(boardKey)) continue;
                    const board = (await env.GHIZ.get(boardKey, 'json')) || {};
                    if (!board[playerId]) continue;
                    delete board[playerId];
                    await env.GHIZ.put(boardKey, JSON.stringify(board));
                    removedById += 1;
                }
                const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
                if (identity && identity.phone) await env.GHIZ.delete(`player:${identity.phone}`);
                await env.GHIZ.delete(`id:${playerId}`);
            }
            return json({ ok: true, ...result, removedById }, 200, origin);
        }

        if (url.pathname === '/register' && request.method === 'POST') {
            const body = await request.json().catch(() => null);
            const name = String((body && body.name) || '').trim().slice(0, 30);
            const phone = String((body && body.phone) || '').trim();
            if (name.length < 3) return json({ error: 'name' }, 400, origin);
            if (!VALID_PHONE.test(phone)) return json({ error: 'phone' }, 400, origin);

            const existing = await env.GHIZ.get(`player:${phone}`, 'json');
            const player = existing || {
                playerId: newId(),
                secret: newId() + newId(),
                phone,
                name,
                createdAt: new Date().toISOString(),
            };
            player.name = name;
            const sandboxPlayer = Boolean(body && body.sandbox) && (await gateState(env)).open;
            if (sandboxPlayer) {
                player.test = true;
                player.sandbox = true;
            }
            await env.GHIZ.put(`player:${phone}`, JSON.stringify(player));
            await env.GHIZ.put(`id:${player.playerId}`, JSON.stringify({ phone, secret: player.secret, name: player.name }));
            return json({ playerId: player.playerId, secret: player.secret, name: player.name }, 200, origin);
        }

        if (url.pathname === '/attempt' && request.method === 'POST') {
            const body = await request.json().catch(() => null);
            const playerId = String((body && body.playerId) || '');
            const secret = String((body && body.secret) || '');
            const dateKey = String((body && body.dateKey) || '');
            const points = Number((body && body.points) || 0);
            const totalMs = Number((body && body.totalMs) || 0);

            const sandbox = isSandboxDate(dateKey);
            if (!playerId || !secret || (!VALID_DATE.test(dateKey) && !sandbox)) return json({ error: 'bad_request' }, 400, origin);
            if (!Number.isFinite(points) || points < 0 || points > 300) return json({ error: 'points' }, 400, origin);
            if (!Number.isFinite(totalMs) || totalMs < 0 || totalMs > 900000) return json({ error: 'time' }, 400, origin);

            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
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
            const dayKey = `attempt:${month}:${playerId}:${dateKey}`;
            const already = await env.GHIZ.get(dayKey);
            if (already) return json({ error: 'already_played' }, 409, origin);

            const category = String((body && body.category) || 'mixed').slice(0, 20);
            const timesRaw = Array.isArray(body && body.times) ? body.times.slice(0, 12) : [];
            const times = timesRaw.map((item) => ({
                level: String((item && item.level) || '').slice(0, 12),
                seconds: Number((item && item.seconds) || 0),
                usedMs: Number((item && item.usedMs) || 0),
                correct: Boolean(item && item.correct),
            })).filter((item) => Number.isFinite(item.seconds) && Number.isFinite(item.usedMs) && item.usedMs >= 0 && item.usedMs <= 120000);
            await env.GHIZ.put(dayKey, JSON.stringify({ points, totalMs, category, times, at: new Date().toISOString() }));

            const boardKey = `board:${month}`;
            const board = (await env.GHIZ.get(boardKey, 'json')) || {};
            const previous = board[playerId] || { playerId, name: identity.name, points: 0, totalMs: 0, days: 0 };
            const entry = {
                playerId,
                name: identity.name,
                points: previous.points + points,
                totalMs: previous.totalMs + totalMs,
                days: previous.days + 1,
            };
            board[playerId] = entry;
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

            return json({ ok: true, entry }, 200, origin);
        }

        if (url.pathname === '/bonus' && request.method === 'POST') {
            const body = await request.json().catch(() => null);
            const playerId = String((body && body.playerId) || '');
            const secret = String((body && body.secret) || '');
            const dateKey = String((body && body.dateKey) || '');
            const amount = Math.min(50, Math.max(0, Number((body && body.amount) || 0)));
            if (!playerId || !secret || !VALID_DATE.test(dateKey) || amount <= 0) return json({ error: 'bad_request' }, 400, origin);

            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (!identity || identity.secret !== secret) return json({ error: 'auth' }, 403, origin);

            const month = dateKey.slice(0, 7);
            const bonusKey = `bonus:${month}:${playerId}`;
            if (await env.GHIZ.get(bonusKey)) return json({ error: 'bonus_used' }, 409, origin);
            await env.GHIZ.put(bonusKey, String(amount));

            const boardKey = `board:${month}`;
            const board = (await env.GHIZ.get(boardKey, 'json')) || {};
            const previous = board[playerId] || { playerId, name: identity.name, points: 0, totalMs: 0, days: 0 };
            board[playerId] = { ...previous, name: identity.name, points: previous.points + amount };
            await env.GHIZ.put(boardKey, JSON.stringify(board));
            return json({ ok: true, points: board[playerId].points }, 200, origin);
        }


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
                .filter((row) => !isTestRow(row))
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs }))
                .sort((a, b) => (b.points - a.points) || (a.totalMs - b.totalMs));
            return json({ code, month, count: rows.length, rows }, 200, origin);
        }

        if (url.pathname === '/leaderboard' && request.method === 'GET') {
            const month = url.searchParams.get('month') || '';
            if (!/^\d{4}-\d{2}$/.test(month)) return json({ error: 'month' }, 400, origin);
            const board = (await env.GHIZ.get(`board:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .filter((row) => !isTestRow(row))
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs, days: row.days }))
                .sort((a, b) => (b.points - a.points) || (a.totalMs - b.totalMs));
            return json({ month, count: rows.length, rows }, 200, origin);
        }

        return json({ error: 'not_found' }, 404, origin);
    },

    // تنضيف احتياطي مجدول قبل الافتتاح (30 ديسمبر 20:00 بتوقيت القاهرة).
    async scheduled(event, env) {
        await purgeTestData(env);
    },
};
