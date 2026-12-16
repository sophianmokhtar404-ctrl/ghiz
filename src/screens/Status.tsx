import React from 'react';
import { ACCEPTANCE, ACCEPTANCE_DONE } from '../data/acceptance';
import { BANK_META } from '../data/questions';
import { ar } from '../lib/format';

const STATE_CLASS: Record<string, string> = {
    'تم': 'gh-tag',
    'جزئي': 'gh-tag gh-tag--warn',
    'المرحلة الجاية': 'gh-tag gh-tag--muted',
    'مش دلوقتي': 'gh-tag gh-tag--muted',
};

export function StatusScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">حالة النسخة الأولى</h2>
        <p className="gh-section__sub">قائمة القبول (12 بند). المنجز: {ar(ACCEPTANCE_DONE)} من {ar(ACCEPTANCE.length)}.</p>

        <ol className="gh-ranks">
            {ACCEPTANCE.map((item) => <li key={item.n} className="gh-status">
                <span className="gh-status__head">
                    <span className="gh-status__n">{ar(item.n)}</span>
                    <span className="gh-status__title">{item.title}</span>
                    <span className={STATE_CLASS[item.state] ?? 'gh-tag'}>{item.state}</span>
                </span>
                <span className="gh-status__note">{item.note}</span>
            </li>)}
        </ol>

        <p className="gh-note">
            بنك الأسئلة الحالي: {ar(BANK_META.count)} سؤالًا في سبعة أقسام، وكلها مراجَعة ومنشورة.
            الهدف {ar(800)} سؤالًا.
        </p>
    </div>;
}
