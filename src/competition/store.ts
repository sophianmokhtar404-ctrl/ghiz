import { useCallback, useEffect, useState } from 'react';
import type { Identity } from './api';
import { todayKey } from '../data/daily';

// الهوية بتتخزن على الجهاز (عشان اللاعب ما يسجلش كل مرة)، والترتيب بيتقرأ من السيرفر.
// المحاولة اليومية الواحدة السيرفر هو اللي بيضمنها، مش الجهاز.

const IDENTITY_KEY = 'ghiz.identity.v1';
const PLAYED_KEY = 'ghiz.played.v1';

export function loadIdentity(): Identity | null {
    try {
        const raw = window.localStorage.getItem(IDENTITY_KEY);
        return raw ? (JSON.parse(raw) as Identity) : null;
    } catch {
        return null;
    }
}

export function saveIdentity(identity: Identity): void {
    try {
        window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
    } catch {
        // التخزين ممنوع: الهوية تفضل في الجلسة بس.
    }
}

export function clearIdentity(): void {
    try {
        window.localStorage.removeItem(IDENTITY_KEY);
    } catch {
        // تجاهل
    }
}

export function markPlayed(dateKey: string): void {
    try {
        window.localStorage.setItem(PLAYED_KEY, JSON.stringify({ dateKey }));
    } catch {
        // تجاهل
    }
}

export function playedTodayLocally(): boolean {
    try {
        const raw = window.localStorage.getItem(PLAYED_KEY);
        if (!raw) return false;
        return (JSON.parse(raw) as { dateKey?: string }).dateKey === todayKey();
    } catch {
        return false;
    }
}

export function isValidPhone(phone: string): boolean {
    return /^01[0125][0-9]{8}$/.test(phone.trim());
}

export function useIdentity() {
    const [identity, setIdentity] = useState<Identity | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setIdentity(loadIdentity());
        setReady(true);
    }, []);

    const save = useCallback((next: Identity) => {
        saveIdentity(next);
        setIdentity(next);
    }, []);

    return { identity, ready, setIdentity: save };
}
