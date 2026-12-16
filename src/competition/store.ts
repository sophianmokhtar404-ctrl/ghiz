import { useCallback, useEffect, useState } from 'react';
import { monthKey } from './daily';
import { todayKey } from '../data/daily';

// حساب اللاعب ولوحة الشهر — على الجهاز حاليًا.
// ده مش ليدربورد حقيقي بين الأجهزة: اللاعب على جهاز تاني مش هيشوف نفسه هنا.
// الليدربورد الحقيقي محتاج سيرفر (Firebase أو غيره)، والقرار ده عند محمد.

export type Player = { name: string; phone: string; createdAt: string };

export type MonthEntry = {
    phone: string;
    name: string;
    points: number;
    totalMs: number;
    days: number;
    bonus: number;
    updatedAt: string;
};

export type MonthBoard = {
    entries: Record<string, MonthEntry>;
    // مفتاح: phone:dateKey — عشان منع المحاولة التانية في نفس اليوم.
    attempts: Record<string, string>;
};

export type Store = {
    player: Player | null;
    months: Record<string, MonthBoard>;
};

const KEY = 'ghiz.competition.v1';

const EMPTY: Store = { player: null, months: {} };

function readStore(): Store {
    try {
        const raw = window.localStorage.getItem(KEY);
        if (!raw) return EMPTY;
        const parsed = JSON.parse(raw) as Store;
        return { player: parsed.player ?? null, months: parsed.months ?? {} };
    } catch {
        return EMPTY;
    }
}

function writeStore(store: Store): void {
    try {
        window.localStorage.setItem(KEY, JSON.stringify(store));
    } catch {
        // التخزين ممنوع (إطار محمي أو وضع خاص): اللعبة تكمل في الجلسة بس.
    }
}

export function isValidPhone(phone: string): boolean {
    return /^01[0125][0-9]{8}$/.test(phone.trim());
}

export function useCompetition() {
    const [store, setStore] = useState<Store>(EMPTY);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setStore(readStore());
        setReady(true);
    }, []);

    const save = useCallback((next: Store) => {
        setStore(next);
        writeStore(next);
    }, []);

    const setPlayer = useCallback((player: Player) => {
        save({ ...readStore(), player });
    }, [save]);

    const board = store.months[monthKey(todayKey())] ?? { entries: {}, attempts: {} };

    const playedToday = Boolean(store.player && board.attempts[`${store.player.phone}:${todayKey()}`]);

    const recordResult = useCallback((input: { points: number; totalMs: number; bonus?: number }) => {
        const current = readStore();
        if (!current.player) return;
        const dateKey = todayKey();
        const month = monthKey(dateKey);
        const monthBoard: MonthBoard = current.months[month] ?? { entries: {}, attempts: {} };
        const phone = current.player.phone;
        const previous = monthBoard.entries[phone];
        const entry: MonthEntry = {
            phone,
            name: current.player.name,
            points: (previous?.points ?? 0) + input.points,
            totalMs: (previous?.totalMs ?? 0) + input.totalMs,
            days: (previous?.days ?? 0) + 1,
            bonus: (previous?.bonus ?? 0) + (input.bonus ?? 0),
            updatedAt: new Date().toISOString(),
        };
        save({
            player: current.player,
            months: {
                ...current.months,
                [month]: {
                    entries: { ...monthBoard.entries, [phone]: entry },
                    attempts: { ...monthBoard.attempts, [`${phone}:${dateKey}`]: 'done' },
                },
            },
        });
    }, [save]);

    const addBonus = useCallback((amount: number) => {
        const current = readStore();
        if (!current.player) return;
        const month = monthKey(todayKey());
        const monthBoard: MonthBoard = current.months[month] ?? { entries: {}, attempts: {} };
        const phone = current.player.phone;
        const previous = monthBoard.entries[phone];
        if (!previous || previous.bonus >= amount) return;
        save({
            player: current.player,
            months: {
                ...current.months,
                [month]: {
                    ...monthBoard,
                    entries: { ...monthBoard.entries, [phone]: { ...previous, bonus: amount, points: previous.points + (amount - previous.bonus) } },
                },
            },
        });
    }, [save]);

    const rows = Object.values(board.entries).sort((a, b) => (b.points - a.points) || (a.totalMs - b.totalMs));

    return { ready, player: store.player, board, rows, playedToday, setPlayer, recordResult, addBonus };
}
