import React, { useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { MAX_ATTEMPTS_PER_QUESTION, MODES, POINTS_PER_CORRECT, QUESTION_SECONDS, STARTING_HINTS } from '../config';
import type { ModeId } from '../config';
import { CategoryPicks, DifficultyPicks, ModePicks } from '../components/Pickers';
import { ar } from '../lib/format';
import { availableCount } from '../quiz/run';
import { useQuiz } from '../quiz/QuizProvider';
import type { CategoryId, Difficulty } from '../types';

export function PlayScreen() {
    const { start } = useQuiz();
    const [modeId, setModeId] = useState<ModeId>('prize');
    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');
    const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
    const available = availableCount(modeId, categoryId, difficulty);
    const mode = MODES.find((item) => item.id === modeId) ?? MODES[0];

    return <div className="gh-screen">
        <h2 className="gh-section__title">المسابقة</h2>
        <p className="gh-section__sub">{mode.blurb}</p>

        <ModePicks value={modeId} onChange={setModeId} />
        <CategoryPicks value={categoryId} onChange={setCategoryId} />
        <DifficultyPicks value={difficulty} onChange={setDifficulty} />

        <ul className="gh-rules">
            <li>الجولة: {ar(available)} سؤالًا متاحًا الآن من أصل {ar(mode.target)}.</li>
            <li>لكل سؤال {ar(MAX_ATTEMPTS_PER_QUESTION)} محاولتين، ومهلة {ar(QUESTION_SECONDS)} ثانية.</li>
            <li>معاك {ar(STARTING_HINTS)} تلميحات في الجولة، والإجابة الصحيحة من أول محاولة بـ{ar(POINTS_PER_CORRECT)} نقاط.</li>
            <li>النقاط داخل اللعبة فقط، ولا تتحول لرصيد نقدي.</li>
        </ul>

        {available === 0
            ? <p className="gh-note">مفيش أسئلة متاحة بالاختيار ده. جرّب مستوى أو قسم تاني.</p>
            : <Link className="gh-btn gh-btn--gold" to="/question" onClick={() => start(modeId, categoryId, difficulty)}>ابدأ الجولة</Link>}

        <Link className="gh-btn gh-btn--ghost" to="/party">أو العب مع أصحابك على نفس الجهاز</Link>
    </div>;
}
