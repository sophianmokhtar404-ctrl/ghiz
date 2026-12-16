import React from 'react';
import { AppLink as Link } from '../ui/router';
import { CrownIcon } from '../components/Icons';
import { COMPETITION } from '../competition/config';
import { daysLeftInMonth } from '../competition/daily';
import { useCompetition } from '../competition/store';
import { ar, arNumber } from '../lib/format';

export function LeadersScreen() {
    const { rows, player, playedToday } = useCompetition();
    const daysLeft = daysLeftInMonth();

    return <div className="gh-screen">
        <h2 className="gh-section__title">ترتيب الشهر</h2>
        <p className="gh-section__sub">النقاط بتتجمع على مدار الشهر، والترتيب بيتصفّر أول كل شهر.</p>

        <div className="gh-card gh-card--prize">
            <span className="gh-card__title">جايزة الشهر {arNumber(COMPETITION.totalMonthly)} جنيه</span>
            <span className="gh-card__blurb">
                الأول {arNumber(COMPETITION.distribution[0])} · التاني {arNumber(COMPETITION.distribution[1])} · التالت {arNumber(COMPETITION.distribution[2])}
            </span>
            <span className="gh-note">{ar(COMPETITION.months)} شهور بس · باقي {ar(daysLeft)} يوم في الشهر ده</span>
        </div>

        {rows.length === 0
            ? <div className="gh-card">
                <span className="gh-card__title">مفيش نتايج على الجهاز ده لسه</span>
                <span className="gh-card__blurb">أول ما تخلص أسئلة النهاردة، اسمك هيظهر هنا بنقاطك.</span>
                {!player && <Link className="gh-btn gh-btn--gold" to="/account">سجّل حسابك</Link>}
                {player && !playedToday && <Link className="gh-btn gh-btn--gold" to="/daily">ابدأ أسئلة النهاردة</Link>}
            </div>
            : <ol className="gh-ranks">
                {rows.map((row, index) => <li key={row.phone} className="gh-rank" data-top={index < 3}>
                    <span className="gh-rank__place">{index < 3 ? <CrownIcon /> : ar(index + 1)}</span>
                    <span className="gh-rank__avatar" aria-hidden="true">{row.name.slice(0, 1)}</span>
                    <span className="gh-rank__name">
                        {row.name}
                        <span className="gh-rank__country">{ar(row.days)} يوم · {ar(Math.round(row.totalMs / 1000))} ثانية</span>
                    </span>
                    <span className="gh-rank__points">{arNumber(row.points)}</span>
                </li>)}
            </ol>}

        <div className="gh-notice">
            <p className="gh-notice__title">قبل الإعلان</p>
            <p className="gh-notice__body">الترتيب ده على الجهاز ده بس. عشان اللاعبين يتنافسوا فعليًا لازم سيرفر يجمّع النتايج من كل الأجهزة، والقرار ده عند محمد.</p>
        </div>
    </div>;
}
