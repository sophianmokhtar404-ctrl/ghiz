import React, { useState } from 'react';
import { TrophyIcon } from '../components/Icons';
import { ACHIEVEMENT_NOTE, TITLES, TROPHIES } from '../data/achievements';
import { ar } from '../lib/format';
import { useQuiz } from '../quiz/QuizProvider';

type TabId = 'prizes' | 'trophies' | 'titles';

const TABS: { id: TabId; label: string }[] = [
    { id: 'prizes', label: 'الجوائز' },
    { id: 'trophies', label: 'الإنجازات' },
    { id: 'titles', label: 'الألقاب' },
];

function Shelf({ shelf }: { shelf: number }) {
    const items = TROPHIES.filter((trophy) => trophy.shelf === shelf);
    return <div className="gh-shelfbox">
        <div className="gh-shelfbox__items">
            {items.map((trophy) => <div key={trophy.id} className="gh-trophy" data-locked={trophy.level > 1}>
                <span className="gh-trophy__icon" aria-hidden="true"><TrophyIcon variant={trophy.icon} /></span>
                <span className="gh-trophy__name">{trophy.name}</span>
                <span className="gh-trophy__level">مستوى {ar(trophy.level)}</span>
                <span className="gh-trophy__req">{trophy.requirement}</span>
            </div>)}
        </div>
        <div className="gh-shelf" aria-hidden="true" />
    </div>;
}

export function AchievementsScreen() {
    const [tab, setTab] = useState<TabId>('trophies');
    const { progress } = useQuiz();

    return <div className="gh-screen">
        <h2 className="gh-section__title">إنجازاتي</h2>
        <p className="gh-section__sub">كؤوس وألقاب على مستويات. {ACHIEVEMENT_NOTE}</p>
        <div className="gh-tabs" role="tablist" aria-label="إنجازاتي">
            {TABS.map((item) => <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className="gh-tab"
                data-active={tab === item.id}
                onClick={() => setTab(item.id)}
            >{item.label}</button>)}
        </div>

        {tab === 'trophies' && <div className="gh-shelves">{[1, 2, 3].map((shelf) => <Shelf key={shelf} shelf={shelf} />)}</div>}

        {tab === 'prizes' && <div className="gh-shelves">
            <Shelf shelf={1} />
            <p className="gh-note">جوائز الرعاة الحقيقية (قسائم وهدايا) ليها شاشة منفصلة، وكلها بانتظار المراجعة القانونية.</p>
        </div>}

        {tab === 'titles' && <div className="gh-cards">
            {TITLES.map((title) => <div key={title.id} className="gh-card">
                <span className="gh-card__title">{title.name}</span>
                <span className="gh-card__blurb">{title.note}</span>
            </div>)}
            <p className="gh-note">نقاطك الحالية: {ar(progress.points)}، وبتتحفظ على الجهاز في النسخة الأولى.</p>
        </div>}
    </div>;
}
