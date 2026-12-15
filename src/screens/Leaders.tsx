import React, { useState } from 'react';
import { CrownIcon } from '../components/Icons';
import { DEMO_LEADERS, LEADER_NOTE, byCountry } from '../data/leaderboard';
import { ar, arNumber } from '../lib/format';
import { useQuiz } from '../quiz/QuizProvider';

type TabId = 'points' | 'world';

export function LeadersScreen() {
    const [tab, setTab] = useState<TabId>('points');
    const { progress } = useQuiz();
    const countries = byCountry(DEMO_LEADERS);

    return <div className="gh-screen">
        <h2 className="gh-section__title">تنافس وشاهد ترتيبك</h2>
        <p className="gh-section__sub">{LEADER_NOTE}</p>
        <div className="gh-tabs" role="tablist" aria-label="لوحة المتصدرين">
            <button type="button" role="tab" aria-selected={tab === 'points'} data-active={tab === 'points'} className="gh-tab" onClick={() => setTab('points')}>الأكثر نقاط</button>
            <button type="button" role="tab" aria-selected={tab === 'world'} data-active={tab === 'world'} className="gh-tab" onClick={() => setTab('world')}>عالمي</button>
        </div>

        {tab === 'points' ? <ol className="gh-ranks">
            {DEMO_LEADERS.map((row, index) => <li key={row.id} className="gh-rank" data-top={index < 2}>
                <span className="gh-rank__place">{index < 2 ? <CrownIcon /> : ar(index + 1)}</span>
                <span className="gh-rank__avatar" aria-hidden="true">{row.name.slice(0, 1)}</span>
                <span className="gh-rank__name">{row.name}<span className="gh-rank__country">{row.country}</span></span>
                <span className="gh-rank__points">{arNumber(row.points)}</span>
            </li>)}
            <li className="gh-rank gh-rank--me">
                <span className="gh-rank__place">•</span>
                <span className="gh-rank__avatar" aria-hidden="true">أ</span>
                <span className="gh-rank__name">أنت<span className="gh-rank__country">على الجهاز ده</span></span>
                <span className="gh-rank__points">{arNumber(progress.points)}</span>
            </li>
        </ol> : <div className="gh-cards">
            {countries.map((row, index) => <div key={row.country} className="gh-card">
                <span className="gh-card__badge">{ar(index + 1)}</span>
                <span className="gh-card__title">{row.country}</span>
                <span className="gh-card__blurb">{ar(row.players)} لاعبين، {arNumber(row.points)} نقطة</span>
            </div>)}
        </div>}
    </div>;
}
