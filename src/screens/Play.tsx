import React, { useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { MAX_ATTEMPTS_PER_QUESTION, MODES, POINTS_PER_CORRECT, QUESTION_SECONDS, STARTING_HINTS } from '../config';
import type { ModeId } from '../config';
import { DIFFICULTIES, CategoryPicks, DifficultyPicks, ModePicks } from '../components/Pickers';
import { ar } from '../lib/format';
import { availableCount } from '../quiz/run';
import { useQuiz } from '../quiz/QuizProvider';
import { useLocalState } from '../ui/localState';
import type { CategoryId, Difficulty } from '../types';

export function PlayScreen() {
    const { start } = useQuiz();
    const [modeId, setModeId] = useState<ModeId>('prize');
    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');
    // المستوى محفوظ على الجهاز، فالمرة الجاية بيبدأ من نفس مستواه من غير ما يختار تاني.
    const [storedLevel, setStoredLevel] = useLocalState<Difficulty | 'all'>('ghiz.level.v1', 'all');
    const difficulty: Difficulty | 'all' = DIFFICULTIES.some((item) => item.value === storedLevel) ? storedLevel : 'all';
    const available = availableCount(modeId, categoryId, difficulty);
    const mode = MODES.find((item) => item.id === modeId) ?? MODES[0];
    const progressive = difficulty === 'all';

    return <div className="gh-screen">
        <h2 className="gh-section__title">المسابقة</h2>
        <p className="gh-section__sub">{mode.blurb}</p>

        <ModePicks value={modeId} onChange={setModeId} />
        <CategoryPicks value={categoryId} onChange={setCategoryId} />

        <h3 className="gh-section__title">مستوى الأسئلة</h3>
        <p className="gh-section__sub">
            {progressive
                ? 'متدرّج: الجولة بتبدأ بأسئلة سهلة وتصعّب واحدة واحدة لحد صعب جدًا.'
                : `كل أسئلة الجولة من مستوى «${difficulty}»، ولو مش كفاية نكمّل من المستويات الأعلى.`}
        </p>
        <DifficultyPicks value={difficulty} onChange={setStoredLevel} />

        <ul className="gh-rules">
            <li>الجولة: {ar(available)} سؤالًا متاحًا الآن من أصل {ar(mode.target)}.</li>
            <li>لكل سؤال {ar(MAX_ATTEMPTS_PER_QUESTION)} محاولتين، ومهلة {ar(QUESTION_SECONDS)} ثانية.</li>
            <li>معاك {ar(STARTING_HINTS)} تلميحات في الجولة، والإجابة الصحيحة من أول محاولة بـ{ar(POINTS_PER_CORRECT)} نقاط.</li>
            <li>النقاط داخل اللعبة فقط، ولا تتحول لرصيد نقدي.</li>
        </ul>

        {available === 0 && !progressive
            ? <div className="gh-card">
                <span className="gh-card__title">الأسئلة من المستوى ده لسه بتتجهز</span>
                <span className="gh-card__blurb">مفيش أسئلة كفاية في «{difficulty}» بالاختيار الحالي. جرّب «متدرّج» وتبدأ من سهل وتصعّب.</span>
                <button type="button" className="gh-btn gh-btn--gold" onClick={() => setStoredLevel('all')}>استخدم متدرّج</button>
            </div>
            : available === 0
                ? <p className="gh-note">مفيش أسئلة متاحة بالاختيار ده. جرّب قسم أو وضع تاني.</p>
                : <Link className="gh-btn gh-btn--gold" to="/question" onClick={() => start(modeId, categoryId, difficulty)}>ابدأ الجولة</Link>}

        <Link className="gh-btn gh-btn--ghost" to="/party">أو العب مع أصحابك على نفس الجهاز</Link>
    </div>;
}
