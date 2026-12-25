import React, { useEffect, useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { CrownIcon } from '../components/Icons';
import { fetchBoard, type BoardRow } from '../competition/api';
import { monthKey } from '../competition/daily';
import { bannerText, phaseFor } from '../competition/phase';
import { useIdentity } from '../competition/store';
import { todayKey } from '../data/daily';
import { ar, arNumber } from '../lib/format';

export function LeadersScreen() {
    const { identity } = useIdentity();
    const month = monthKey(todayKey());
    const phase = phaseFor(todayKey());
    const banner = bannerText(phase, todayKey());
    const [rows, setRows] = useState<BoardRow[]>([]);
    const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

    useEffect(() => {
        let alive = true;
        setState('loading');
        fetchBoard(month)
            .then((result) => {
                if (!alive) return;
                setRows(result);
                setState('ok');
            })
            .catch(() => {
                if (!alive) return;
                setState('error');
            });
        return () => {
            alive = false;
        };
    }, [month]);

    return <div className="gh-screen">
        <h2 className="gh-section__title">ترتيب الشهر</h2>
        <p className="gh-section__sub">النقاط بتتجمع على مدار الشهر، والترتيب بيتصفّر أول كل شهر. المصدر سيرفر المسابقة.</p>

        <div className="gh-card gh-card--prize">
            <span className="gh-card__title">{banner.title}</span>
            <span className="gh-card__blurb">{banner.blurb}</span>
            <span className="gh-note">{banner.note}</span>
        </div>

        {state === 'loading' && <p className="gh-note">بنحمّل الترتيب من السيرفر…</p>}

        {state === 'error' && <div className="gh-card">
            <span className="gh-card__title">الترتيب مش متاح دلوقتي</span>
            <span className="gh-card__blurb">السيرفر ما ردّش. جرّب تحدّث الصفحة بعد شوية.</span>
        </div>}

        {state === 'ok' && rows.length === 0 && <div className="gh-card">
            <span className="gh-card__title">مفيش نتايج الشهر ده لسه</span>
            <span className="gh-card__blurb">أول ما حد يخلص أسئلة النهاردة، اسمه هيظهر هنا.</span>
            {!identity && <Link className="gh-btn gh-btn--gold" to="/account">سجّل حسابك</Link>}
            {identity && <Link className="gh-btn gh-btn--gold" to="/daily">المسابقة اليومية</Link>}
        </div>}

        {state === 'ok' && rows.length > 0 && <ol className="gh-ranks">
            {rows.map((row, index) => <li key={`${row.name}-${index}`} className="gh-rank" data-top={index < 3}>
                <span className="gh-rank__place">{index < 3 ? <CrownIcon /> : ar(index + 1)}</span>
                <span className="gh-rank__avatar" aria-hidden="true">{row.name.slice(0, 1)}</span>
                <span className="gh-rank__name">
                    {row.name}
                    <span className="gh-rank__country">{ar(row.days)} يوم · {ar(Math.round(row.totalMs / 1000))} ثانية</span>
                </span>
                <span className="gh-rank__points">{arNumber(row.points)}</span>
            </li>)}
        </ol>}

        <p className="gh-note">لو فيه تساوي في النقط، الترتيب النهائي والفايز بيتحددوا بقرعة.</p>
    </div>;
}
