import React, { useEffect, useState } from 'react';
import { openSandboxGate, sandboxGateStatus } from '../competition/api';
import { DailyScreen } from './Daily';

// أمر داخلي للتجربة: بيفتح بوابة السيرفر بمفتاح، وبعدها بيشغّل نفس شاشة مسابقة اليوم
// في وضع SANDBOX (محاولات على مفتاح منفصل، ومش بتلمس الترتيب الحقيقي).
export function SandboxScreen() {
    const [key, setKey] = useState('');
    const [state, setState] = useState<'idle' | 'opening' | 'open' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [started, setStarted] = useState(false);

    useEffect(() => {
        void (async () => {
            try {
                const status = await sandboxGateStatus();
                if (status.open) {
                    setMessage(`البوابة مفتوحة — المحاولات ${status.attempts || 0} من ${status.max || 30}`);
                    setState('open');
                }
            } catch {
                // البوابة مش متاحة
            }
        })();
    }, []);

    const open = async () => {
        setState('opening');
        setMessage('');
        try {
            const result = await openSandboxGate(key.trim());
            const status = await sandboxGateStatus();
            setMessage(`البوابة مفتوحة لحد ${new Date(Number(result.expiresAt || status.expiresAt || 0)).toLocaleString('ar-EG')} — المحاولات ${status.attempts || 0} من ${status.max || 30}`);
            setState('open');
        } catch {
            setState('error');
            setMessage('المفتاح غلط أو البوابة مش متاحة.');
        }
    };

    if (started) return <DailyScreen sandbox />;

    return <div className="gh-screen">
        <h2 className="gh-section__title">وضع التجربة (داخلي)</h2>
        <p className="gh-section__sub">محاولات هنا بتتسجل على مفتاح SANDBOX منفصل، والترتيب الحقيقي ما بيتأثرش.</p>
        <input className="gh-input" value={key} onChange={(event) => setKey(event.target.value)} placeholder="مفتاح البوابة" aria-label="مفتاح البوابة" />
        <button type="button" className="gh-btn gh-btn--gold" disabled={state === 'opening' || !key.trim()} onClick={() => void open()}>افتح البوابة</button>
        {message && <p className="gh-note">{message}</p>}
        {state === 'open' && <button type="button" className="gh-btn gh-btn--gold" onClick={() => setStarted(true)}>ابدأ جولة التجربة</button>}
    </div>;
}
