import React, { useState } from 'react';
import { AppLink as Link, useRouter } from '../ui/router';
import { COMPETITION } from '../competition/config';
import { registerPlayer } from '../competition/api';
import { isValidPhone, useIdentity } from '../competition/store';

export function AccountScreen() {
    const { identity, setIdentity } = useIdentity();
    const { navigate } = useRouter();
    const [name, setName] = useState(identity?.name ?? '');
    const [phone, setPhone] = useState(identity?.phone ?? '');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [saved, setSaved] = useState(false);
    const [nameLocked, setNameLocked] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (name.trim().length < 3) {
            setError('اكتب اسمك بالكامل، 3 حروف على الأقل.');
            return;
        }
        if (!isValidPhone(phone)) {
            setError('رقم الموبايل لازم يبقى 11 رقم ويبدأ بـ010 أو 011 أو 012 أو 015.');
            return;
        }
        setError('');
        setBusy(true);
        try {
            const created = await registerPlayer(name.trim(), phone.trim());
            setIdentity(created);
            setNameLocked(created.name !== name.trim());
            setSaved(true);
        } catch (submitError) {
            const code = submitError instanceof Error ? submitError.message : 'unknown';
            setError(code === 'phone'
                ? 'الرقم مش مقبول من السيرفر. راجعه وجرب تاني.'
                : 'مش قادرين نوصل للسيرفر دلوقتي. جرب تاني بعد شوية.');
        } finally {
            setBusy(false);
        }
    };

    return <div className="gh-screen">
        <h2 className="gh-section__title">حسابي</h2>
        <p className="gh-section__sub">الاسم والموبايل بيدخلوك {COMPETITION.title}. من غيرهم مفيش ترتيب ولا جايزة.</p>

        <form onSubmit={submit} className="gh-form">
            <label className="gh-field">
                <span className="gh-field__label">الاسم</span>
                <input className="gh-input" type="text" value={name} maxLength={30} onChange={(event) => setName(event.target.value)} placeholder="اسمك زي ما تحب يظهر في الترتيب" />
            </label>
            <label className="gh-field">
                <span className="gh-field__label">الموبايل</span>
                <input className="gh-input" type="tel" inputMode="numeric" value={phone} maxLength={11} onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, ''))} placeholder="01xxxxxxxxx" dir="ltr" />
            </label>
            {error && <p className="gh-note gh-note--error">{error}</p>}
            <button type="submit" className="gh-btn gh-btn--gold" disabled={busy}>{busy ? 'بيتسجل…' : 'احفظ بياناتي'}</button>
        </form>

        {saved && <div className="gh-card">
            <span className="gh-card__title">اتسجلت على السيرفر</span>
            <span className="gh-card__blurb">{nameLocked
                ? `الرقم ده متسجل قبل كده باسم «${identity?.name ?? ''}»، والاسم بيتثبت أول مرة ومينفعش يتغير.`
                : 'اسمك ورقمك اتسجلوا، وتقدر تبدأ مسابقة النهاردة.'}</span>
            <button type="button" className="gh-btn gh-btn--gold" onClick={() => navigate('/daily')}>روح للمسابقة اليومية</button>
        </div>}

        {identity && !saved && <div className="gh-card">
            <span className="gh-card__title">مسجل باسم</span>
            <span className="gh-card__blurb">{identity.name}، {identity.phone}</span>
            <Link className="gh-btn gh-btn--ghost" to="/daily">المسابقة اليومية</Link>
        </div>}

        <div className="gh-notice">
            <p className="gh-notice__title">فين بياناتك</p>
            <p className="gh-notice__body">الاسم والموبايل بيتسجلوا على سيرفر المسابقة (Cloudflare) عشان الترتيب يبقى واحد لكل اللاعبين. رقمك مش بيظهر لحد، والترتيب بيظهر الاسم والنقاط بس.</p>
        </div>
    </div>;
}
