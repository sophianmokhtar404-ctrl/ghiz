import React from 'react';
import { AppLink as Link } from '../ui/router';
import { SponsorCard } from '../components/AdSlot';
import { CASH_POLICY, PRIZE_KIND_LABEL, SPONSOR_PRIZES } from '../prizes/prizes';
import { ar } from '../lib/format';

export function PrizesScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">جوائز الرعاة</h2>
        <p className="gh-section__sub">مسار مستقل عن النقاط: قسائم وهدايا من شركات متعاونة، بشروط معلنة ومراجعة قانونية قبل الإطلاق.</p>

        <div className="gh-notice">
            <p className="gh-notice__title">عرض توضيحي فقط</p>
            <p className="gh-notice__body">الرعاة والأسماء هنا محاكاة للتصميم. مفيش استلام ولا شحن ولا دفع في النسخة الأولى.</p>
        </div>

        <SponsorCard />

        <div className="gh-cards">
            {SPONSOR_PRIZES.map((prize, index) => <article key={prize.id} className="gh-card">
                <span className="gh-card__badge">{ar(index + 1)}</span>
                <span className="gh-card__title">{prize.title}</span>
                <span className="gh-card__blurb">{prize.sponsor}</span>
                <span className="gh-tag">{PRIZE_KIND_LABEL[prize.kind]}</span>
                <span className="gh-tag gh-tag--warn">{prize.legal}</span>
                <p className="gh-card__body">{prize.description}</p>
                <ul className="gh-rules">
                    {prize.terms.map((term) => <li key={term}>{term}</li>)}
                </ul>
                <span className="gh-card__blurb">طريقة الاختيار: {prize.selection}</span>
            </article>)}
        </div>

        <div className="gh-notice gh-notice--teal">
            <p className="gh-notice__title">قاعدة ثابتة</p>
            <p className="gh-notice__body">{CASH_POLICY}</p>
        </div>

        <Link className="gh-btn gh-btn--gold" to="/rules">شروط المسابقة وآلية الاختيار</Link>
    </div>;
}
