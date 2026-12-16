import React, { useState } from 'react';
import { AppLink as Link, useRouter } from '../ui/router';
import { COMPETITION } from '../competition/config';
import { isValidPhone, useCompetition } from '../competition/store';

export function AccountScreen() {
    const { player, setPlayer } = useCompetition();
    const { navigate } = useRouter();
    const [name, setName] = useState(player?.name ?? '');
    const [phone, setPhone] = useState(player?.phone ?? '');
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);

    const submit = (event: React.FormEvent) => {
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
        setPlayer({ name: name.trim(), phone: phone.trim(), createdAt: player?.createdAt ?? new Date().toISOString() });
        setSaved(true);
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
            <button type="submit" className="gh-btn gh-btn--gold">احفظ بياناتي</button>
        </form>

        {saved && <div className="gh-card">
            <span className="gh-card__title">اتحفظت</span>
            <span className="gh-card__blurb">تقدر تبدأ مسابقة النهاردة من صفحة المسابقة اليومية.</span>
            <button type="button" className="gh-btn gh-btn--gold" onClick={() => navigate('/daily')}>روح للمسابقة اليومية</button>
        </div>}

        {player && !saved && <div className="gh-card">
            <span className="gh-card__title">مسجل باسم</span>
            <span className="gh-card__blurb">{player.name}، {player.phone}</span>
            <Link className="gh-btn gh-btn--ghost" to="/daily">المسابقة اليومية</Link>
        </div>}

        <div className="gh-notice">
            <p className="gh-notice__title">فين بياناتك</p>
            <p className="gh-notice__body">الاسم والموبايل محفوظين على الجهاز ده بس في النسخة الحالية. مفيش سيرفر ولا مشاركة مع حد. قبل الإعلان لازم السيرفر يتوصل عشان الترتيب يبقى بين كل اللاعبين.</p>
        </div>
    </div>;
}
