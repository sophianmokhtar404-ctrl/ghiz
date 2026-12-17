import React from 'react';
import { AppLink as Link } from '../ui/router';
import terms from '../../content/terms.json';

// نص الشروط نفسه في content/terms.json، والصفحة الثابتة rules.html بتتولد منه،
// فالتطبيق واللينك اللي في وصف الإعلان بيعرضوا نفس الكلام حرفيًا.
export function RulesScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">{terms.title}</h2>
        <p className="gh-section__sub">آخر تحديث: {terms.updatedLabel}</p>

        <div className="gh-notice">
            <p className="gh-notice__title">الجايزة</p>
            <p className="gh-notice__body">{terms.prizeSentence}</p>
        </div>

        <ol className="gh-rules gh-rules--numbered">
            {terms.sections.map((section) => <li key={section.title}>
                <strong>{section.title}</strong>
                <ul className="gh-rules">
                    {section.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
            </li>)}
        </ol>

        <div className="gh-actions">
            <Link className="gh-btn gh-btn--gold" to="/daily">ابدأ مسابقة اليوم</Link>
            <Link className="gh-btn gh-btn--ghost" to="/how">طريقة اللعب</Link>
        </div>
    </div>;
}
