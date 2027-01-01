// عميل API الترتيب المركزي (Cloudflare Worker + KV).
// السيرفر هو المرجع: هو اللي بيرفض المحاولة التانية في نفس اليوم، وهو مصدر الترتيب.

export const API_BASE = 'https://ghiz-api.hakheeli-app.workers.dev';

export type Identity = { playerId: string; secret: string; name: string; phone: string };

export type BoardRow = { name: string; points: number; totalMs: number; days: number };

async function post<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = (data as { error?: string }).error ?? `http_${response.status}`;
        throw new Error(error);
    }
    return data as T;
}

export async function registerPlayer(name: string, phone: string): Promise<Identity> {
    const data = await post<{ playerId: string; secret: string; name: string; locked?: boolean }>('/register', { name, phone });
    // الاسم اللي السيرفر بيرجّعه هو المعتمد: الاسم بيتثبت أول مرة ومينفعش يتغير.
    return { playerId: data.playerId, secret: data.secret, name: data.name, phone };
}

export type DailyQuestion = {
    qid: string;
    prompt: string;
    choices: string[];
    difficulty: string;
    seconds: number;
};

// أسئلة اليوم بتيجي من السيرفر من غير الإجابة الصحيحة: السيرفر هو المرجع في النقط.
export async function fetchDailyQuestions(dateKey: string, category: string): Promise<DailyQuestion[]> {
    const response = await fetch(`${API_BASE}/daily?date=${encodeURIComponent(dateKey)}&category=${encodeURIComponent(category)}`);
    if (!response.ok) throw new Error(`http_${response.status}`);
    const data = (await response.json()) as { questions?: DailyQuestion[] };
    return data.questions ?? [];
}

// بنبعت إجاباتنا وأوقاتنا بس. النقط بتتحسب على السيرفر، ومفيش أي رقم نقط بيتبعت من هنا.
export async function submitAnswers(input: {
    identity: Identity;
    dateKey: string;
    category: string;
    answers: { qid: string; choice: number; usedMs: number }[];
    roomCode?: string | null;
}): Promise<{ ok: true; points: number }> {
    const data = await post<{ ok: true; points: number }>('/attempt', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        category: input.category,
        answers: input.answers,
        roomCode: input.roomCode ?? '',
    });
    return { ok: true, points: data.points ?? 0 };
}

export async function openSandboxGate(key: string, maxAttempts = 30): Promise<{ open: boolean; expiresAt?: number; max?: number }> {
    const response = await fetch(`${API_BASE}/gate/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-gate-key': key },
        body: JSON.stringify({ maxAttempts }),
    });
    if (!response.ok) throw new Error(`http_${response.status}`);
    return (await response.json()) as { open: boolean; expiresAt?: number; max?: number };
}

export async function sandboxGateStatus(): Promise<{ open: boolean; attempts?: number; max?: number; expiresAt?: number | null }> {
    const response = await fetch(`${API_BASE}/gate/status`);
    if (!response.ok) throw new Error(`http_${response.status}`);
    return (await response.json()) as { open: boolean; attempts?: number; max?: number; expiresAt?: number | null };
}

export async function fetchBoard(month: string): Promise<BoardRow[]> {
    const response = await fetch(`${API_BASE}/leaderboard?month=${encodeURIComponent(month)}`);
    if (!response.ok) throw new Error(`http_${response.status}`);
    const data = (await response.json()) as { rows?: BoardRow[] };
    return data.rows ?? [];
}

export async function claimBonus(input: { identity: Identity; dateKey: string }): Promise<{ ok: true; points: number }> {
    const data = await post<{ ok: true; points: number }>('/bonus', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        amount: 50,
    });
    return { ok: true, points: data.points ?? 0 };
}
