import React from 'react';
import { AppLink as Link } from '../ui/router';
import { AdSlot } from '../components/AdSlot';
import { STORE_PACKS, STORE_POLICY } from '../monetization/store';
import { ar, arNumber } from '../lib/format';

export function StoreScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">المتجر</h2>
        <p className="gh-section__sub">حزم محاولات وتلميحات. الدفع لسه مش متوصل، وكل الحزم مقفولة.</p>

        <div className="gh-notice">
            <p className="gh-notice__title">مقفول دلوقتي</p>
            <p className="gh-notice__body">{STORE_POLICY}</p>
        </div>

        <div className="gh-cards">
            {STORE_PACKS.map((pack, index) => <div key={pack.id} className="gh-card">
                <span className="gh-card__badge">{ar(index + 1)}</span>
                <span className="gh-card__title">{pack.title}</span>
                <span className="gh-card__blurb">{pack.contents}</span>
                <span className="gh-price">{arNumber(pack.priceEgp)} جنيه</span>
                <span className="gh-tag gh-tag--muted">{pack.status}</span>
                <span className="gh-note">{pack.note}</span>
            </div>)}
        </div>

        <AdSlot id="store_banner" />

        <div className="gh-actions">
            <Link className="gh-btn gh-btn--ghost" to="/prizes">جوائز الرعاة</Link>
            <Link className="gh-btn gh-btn--ghost" to="/rules">الشروط</Link>
        </div>
    </div>;
}
