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
    const data = await post<{ playerId: string; secret: string; name: string }>('/register', { name, phone });
    return { playerId: data.playerId, secret: data.secret, name: data.name, phone };
}

export async function submitAttempt(input: {
    identity: Identity;
    dateKey: string;
    points: number;
    totalMs: number;
    category?: string;
    roomCode?: string | null;
    times?: { level: string; seconds: number; usedMs: number; correct: boolean }[];
}): Promise<{ ok: true }> {
    await post<{ ok: true }>('/attempt', {
        playerId: input.identity.playerId,
        secret: input.identity.secret,
        dateKey: input.dateKey,
        points: input.points,
        totalMs: input.totalMs,
        category: input.category ?? 'mixed',
        roomCode: input.roomCode ?? '',
        times: input.times ?? [],
    });
    return { ok: true };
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
