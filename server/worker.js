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
        'Access-Control-Allow-Headers': 'Content-Type',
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

        if (url.pathname === '/health') {
            return json({ ok: true, service: 'ghiz-api', ts: Date.now() }, 200, origin);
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

            if (!playerId || !secret || !VALID_DATE.test(dateKey)) return json({ error: 'bad_request' }, 400, origin);
            if (!Number.isFinite(points) || points < 0 || points > 300) return json({ error: 'points' }, 400, origin);
            if (!Number.isFinite(totalMs) || totalMs < 0 || totalMs > 900000) return json({ error: 'time' }, 400, origin);

            const identity = await env.GHIZ.get(`id:${playerId}`, 'json');
            if (!identity || identity.secret !== secret) return json({ error: 'auth' }, 403, origin);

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
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs }))
                .sort((a, b) => (b.points - a.points) || (a.totalMs - b.totalMs));
            return json({ code, month, count: rows.length, rows }, 200, origin);
        }

        if (url.pathname === '/leaderboard' && request.method === 'GET') {
            const month = url.searchParams.get('month') || '';
            if (!/^\d{4}-\d{2}$/.test(month)) return json({ error: 'month' }, 400, origin);
            const board = (await env.GHIZ.get(`board:${month}`, 'json')) || {};
            const rows = Object.values(board)
                .map((row) => ({ name: row.name, points: row.points, totalMs: row.totalMs, days: row.days }))
                .sort((a, b) => (b.points - a.points) || (a.totalMs - b.totalMs));
            return json({ month, count: rows.length, rows }, 200, origin);
        }

        return json({ error: 'not_found' }, 404, origin);
    },
};
