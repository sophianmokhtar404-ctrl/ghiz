// اختبار محلي للـworker بKV وهمي — من غير أي شبكة.
import fs from 'node:fs';
import worker from './worker.js';

const store = new Map();
const GHIZ = {
    async get(key, type) {
        const v = store.get(key);
        if (v === undefined) return null;
        return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, value) { store.set(key, value); },
    async delete(key) { store.delete(key); },
    async list({ prefix = '', cursor } = {}) {
        const keys = [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name }));
        return { keys, list_complete: true };
    },
};
const env = { GHIZ, ADMIN_TOKEN: 'admintok', GATE_KEY: 'gatekey' };
const ORIGIN = 'https://sophianmokhtar404-ctrl.github.io';

async function call(path, { method = 'GET', body, headers = {} } = {}) {
    const req = new Request(`https://x${path}`, {
        method,
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json', ...headers },
        body: body ? JSON.stringify(body) : undefined,
    });
    const res = await worker.fetch(req, env);
    return { status: res.status, data: await res.json().catch(() => null) };
}

const source = JSON.parse(fs.readFileSync(new URL('../content/questions.source.json', import.meta.url), 'utf8'));
const answerText = new Map(source.questions.map((q) => [q.id, q.choices[q.answer].trim()]));

let failures = 0;
function check(name, cond, extra) {
    console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + JSON.stringify(extra)}`);
    if (!cond) failures += 1;
}

// 1) أسئلة اليوم
const daily = await call('/daily?date=2027-01-01&category=mixed');
check('daily 200 + 10 questions', daily.status === 200 && daily.data.questions.length === 10, daily);
check('daily has no answers', !JSON.stringify(daily.data).includes('answerHash') && !('answer' in (daily.data.questions[0] || {})), daily.data.questions?.[0]);
const prompts = daily.data.questions.map((q) => q.prompt);
console.log('first prompt:', prompts[0]);
console.log('fourth prompt:', prompts[3]);

// 2) التسجيل وقفل الاسم
const reg = await call('/register', { method: 'POST', body: { name: 'لاعب أول', phone: '01011112222' } });
check('register ok', reg.status === 200 && !!reg.data.playerId, reg);
const reg2 = await call('/register', { method: 'POST', body: { name: 'اسم تاني', phone: '01011112222' } });
check('re-register keeps name', reg2.data.name === 'لاعب أول' && reg2.data.playerId === reg.data.playerId, reg2);
check('re-register flagged locked', reg2.data.locked === true, reg2);

// 3) محاولة بنقط من العميل
const answersAll = daily.data.questions.map((q) => {
    const idx = q.choices.findIndex((c) => c.trim() === answerText.get(q.qid));
    return { qid: q.qid, choice: idx, usedMs: 4000 };
});
const cheat = await call('/attempt', { method: 'POST', body: { playerId: reg.data.playerId, secret: reg.data.secret, dateKey: '2027-01-01', category: 'mixed', points: 300, answers: answersAll } });
check('client points rejected', cheat.status === 400 && cheat.data.error === 'client_points', cheat);

// 4) محاولة صحيحة = أقصى مجموع
const good = await call('/attempt', { method: 'POST', body: { playerId: reg.data.playerId, secret: reg.data.secret, dateKey: '2027-01-01', category: 'mixed', answers: answersAll } });
check('honest attempt ok', good.status === 200 && good.data.ok, good);
check('honest attempt = 155', good.data.points === 155, good.data);

// 5) محاولة تانية نفس اليوم
const again = await call('/attempt', { method: 'POST', body: { playerId: reg.data.playerId, secret: reg.data.secret, dateKey: '2027-01-01', category: 'mixed', answers: answersAll } });
check('second attempt rejected', again.status === 409 && again.data.error === 'already_played', again);

// 6) لاعب تاني بإجابات غلط
const reg3 = await call('/register', { method: 'POST', body: { name: 'لاعب تاني', phone: '01011113333' } });
const wrong = await call('/attempt', { method: 'POST', body: { playerId: reg3.data.playerId, secret: reg3.data.secret, dateKey: '2027-01-01', category: 'mixed', answers: daily.data.questions.map((q) => ({ qid: q.qid, choice: -1, usedMs: 1000 })) } });
check('all-wrong attempt = 0 points', wrong.status === 200 && wrong.data.points === 0, wrong);

// 7) إجابة سؤال مش من مجموعة اليوم
const alien = await call('/attempt', { method: 'POST', body: { playerId: reg3.data.playerId, secret: reg3.data.secret, dateKey: '2027-01-02', category: 'mixed', answers: [{ qid: 'nope', choice: 0, usedMs: 100 }] } });
check('unknown question rejected', alien.status === 400 && ['bad_question', 'incomplete'].includes(alien.data.error), alien);

// 8) الترتيب
const board = await call('/leaderboard?month=2027-01');
check('leaderboard shows 2 players', board.data.count === 2, board.data);
check('leaderboard top = 155', board.data.rows[0].points === 155, board.data.rows[0]);

// 9) قسم غير معروف
const badCat = await call('/daily?date=2027-01-01&category=xyz');
check('bad category rejected', badCat.status === 400, badCat);

// 10) حد التسجيل: 12 في الساعة
let limited = false;
for (let i = 0; i < 15; i += 1) {
    const r = await call('/register', { method: 'POST', body: { name: `لاعب ${i}`, phone: `0109999000${i % 10}` } });
    if (r.status === 429) limited = true;
}
check('register rate limited', limited, 'no 429 after 15 tries');

console.log(failures === 0 ? 'ALL PASS' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
