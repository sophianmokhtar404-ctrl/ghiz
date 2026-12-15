import { useCallback, useEffect, useState } from 'react';

export type LocalStateStatus = { ready: boolean; message: string };

// تخزين على الجهاز، وبيرجع لذاكرة الجلسة لو التخزين ممنوع (إطار محمي أو وضع خاص).
export function useLocalState<T>(key: string, initialValue: T): [T, (value: T) => void, LocalStateStatus] {
    const [value, setValue] = useState<T>(initialValue);
    const [ready, setReady] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw) setValue(JSON.parse(raw) as T);
        } catch {
            setMessage('التخزين على الجهاز مش متاح هنا، والنقاط هتفضل في الجلسة بس.');
        }
        setReady(true);
    }, [key]);

    const save = useCallback((next: T) => {
        setValue(next);
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
            setMessage('التخزين على الجهاز مش متاح هنا، والنقاط هتفضل في الجلسة بس.');
        }
    }, [key]);

    return [value, save, { ready, message }];
}
