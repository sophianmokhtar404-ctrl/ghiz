// غرف الأصحاب: الغرفة بتجمع محاولات اللاعبين اليومية في مجموعة واحدة.
// الغرفة مش لعبة تانية ومش بتضاعف النقط: النقط بتتسجل مرة واحدة في الترتيب العام،
// وترتيب الغرفة مجرد فلتر على نفس المحاولات.

import { API_BASE, type BoardRow, type Identity } from './api';

export type Room = {
    code: string;
    ownerId: string;
    category: string;
    mode: 'async' | 'live';
    startAt: string;
    createdAt: string;
    members: Record<string, string>;
};

const ROOM_KEY = 'ghiz.room.v1';

export function saveRoomCode(code: string): void {
    try {
        window.localStorage.setItem(ROOM_KEY, JSON.stringify({ code }));
    } catch {
        // التخزين ممنوع: الغرفة تفضل في الجلسة بس.
    }
}

export function getRoomCode(): string | null {
    try {
        const raw = window.localStorage.getItem(ROOM_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as { code?: string };
        return parsed.code ?? null;
    } catch {
        return null;
    }
}

export function clearRoomCode(): void {
    try {
        window.localStorage.removeItem(ROOM_KEY);
    } catch {
        // تجاهل
    }
}

async function post<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error((data as { error?: string }).error ?? `http_${response.status}`);
    return data as T;
}

export async function createRoom(identity: Identity, category: string): Promise<Room> {
    const data = await post<{ room: Room }>('/room', {
        playerId: identity.playerId,
        secret: identity.secret,
        category,
        mode: 'async',
    });
    saveRoomCode(data.room.code);
    return data.room;
}

export async function joinRoom(identity: Identity, code: string): Promise<Room> {
    const data = await post<{ room: Room }>('/room/join', {
        playerId: identity.playerId,
        secret: identity.secret,
        code: code.trim().toUpperCase(),
    });
    saveRoomCode(data.room.code);
    return data.room;
}

export async function fetchRoom(code: string): Promise<Room> {
    const response = await fetch(`${API_BASE}/room?code=${encodeURIComponent(code)}`);
    if (!response.ok) throw new Error(`http_${response.status}`);
    const data = (await response.json()) as { room: Room };
    return data.room;
}

export async function fetchRoomBoard(code: string, month: string): Promise<BoardRow[]> {
    const response = await fetch(`${API_BASE}/roomboard?code=${encodeURIComponent(code)}&month=${encodeURIComponent(month)}`);
    if (!response.ok) throw new Error(`http_${response.status}`);
    const data = (await response.json()) as { rows?: BoardRow[] };
    return data.rows ?? [];
}

export function roomInviteLink(code: string): string {
    const base = typeof window === 'undefined' ? 'https://sophianmokhtar404-ctrl.github.io/ghiz/' : window.location.origin + window.location.pathname;
    return `${base}?room=${code}`;
}

export function whatsappInvite(code: string, categoryLabel: string): string {
    const text = `تعالى نلعب مسابقة جهبز مع بعض. الغرفة: ${code}، ${categoryLabel}. افتح اللينك: ${roomInviteLink(code)}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
