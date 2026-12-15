import React from 'react';
import { AppLink as Link } from '../ui/router';
import { visibleCategories } from '../data/categories';
import { QUESTIONS } from '../data/questions';
import { ar } from '../lib/format';

export function CategoriesScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">الأقسام</h2>
        <p className="gh-section__sub">سبعة أقسام. الأسئلة المتاحة حاليًا موزّعة عليهم كلهم، والناقص بيتملّى بالتدريج.</p>
        <div className="gh-cards">
            {visibleCategories().map((category) => {
                const have = QUESTIONS.filter((question) => question.category === category.id).length;
                const percent = Math.round((have / category.target) * 100);
                return <div key={category.id} className="gh-card">
                    <span className="gh-card__title">{category.name}</span>
                    <span className="gh-card__blurb">{category.description}</span>
                    <span className="gh-cat__count">{ar(have)} من {ar(category.target)} سؤالًا</span>
                    <span className="gh-progress" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
                </div>;
            })}
        </div>
        <p className="gh-note">الأقسام الستة تجمع {ar(530)} سؤالًا من أصل {ar(800)}. الـ{ar(270)} الباقية محتاجة قرار توزيع قبل ما نبدأ كتابتها.</p>
        <Link className="gh-btn gh-btn--gold" to="/play">ابدأ من المسابقة</Link>
    </div>;
}
