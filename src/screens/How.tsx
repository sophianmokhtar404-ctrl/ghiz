import React from 'react';
import { AppLink as Link } from '../ui/router';
import how from '../../content/how.json';

// نفس محتوى صفحة how.html الثابتة، من ملف واحد content/how.json.
export function HowScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">{how.title}</h2>
        <p className="gh-section__sub">{how.intro}</p>

        <div className="gh-notice">
            <p className="gh-notice__title">الجايزة</p>
            <p className="gh-notice__body">{how.prizeSentence}</p>
        </div>

        {how.sections.map((section) => <section className="gh-section" key={section.title}>
            <h3 className="gh-section__title">{section.title}</h3>
            <ul className="gh-rules">
                {section.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
        </section>)}

        <div className="gh-actions">
            <Link className="gh-btn gh-btn--gold" to="/daily">ابدأ مسابقة اليوم</Link>
            <Link className="gh-btn gh-btn--ghost" to="/room">غرفة الأصحاب</Link>
            <Link className="gh-btn gh-btn--ghost" to="/rules">الشروط كاملة</Link>
        </div>
    </div>;
}
