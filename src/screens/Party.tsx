import React, { useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { MODES } from '../config';
import type { ModeId } from '../config';
import { DIFFICULTIES, CategoryPicks, DifficultyPicks, ModePicks } from '../components/Pickers';
import { ar } from '../lib/format';
import { availableCount } from '../quiz/run';
import { MAX_PLAYERS, MIN_PLAYERS } from '../quiz/room';
import { useQuiz } from '../quiz/QuizProvider';
import { useLocalState } from '../ui/localState';
import type { CategoryId, Difficulty } from '../types';

export function PartyScreen() {
    const { startParty } = useQuiz();
    const [count, setCount] = useState(2);
    const [names, setNames] = useState<string[]>(['', '', '', '']);
    const [modeId, setModeId] = useState<ModeId>('quick');
    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');
    const [storedLevel, setStoredLevel] = useLocalState<Difficulty | 'all'>('ghiz.level.v1', 'all');
    const difficulty: Difficulty | 'all' = DIFFICULTIES.some((item) => item.value === storedLevel) ? storedLevel : 'all';
    const mode = MODES.find((item) => item.id === modeId) ?? MODES[0];
    const available = availableCount(modeId, categoryId, difficulty);
    const players = names.slice(0, count);
    const turns = available * count;

    const setName = (index: number, value: string) => {
        const next = [...names];
        next[index] = value;
        setNames(next);
    };

    return <div className="gh-screen">
        <h2 className="gh-section__title">مع بعض على نفس الجهاز</h2>
        <p className="gh-section__sub">2 إلى 4 لاعبين، نفس الأسئلة، وكل واحد بيجاوب في دوره على نفس الموبايل.</p>

        <div className="gh-picks" role="group" aria-label="عدد اللاعبين">
            {[2, 3, 4].map((value) => <button
                key={value}
                type="button"
                className="gh-pick"
                aria-pressed={count === value}
                data-active={count === value}
                onClick={() => setCount(value)}
            >{ar(value)} لاعبين</button>)}
        </div>

        <div className="gh-names">
            {players.map((name, index) => <label key={index} className="gh-field">
                <span className="gh-field__label">اسم اللاعب {ar(index + 1)}</span>
                <input
                    className="gh-input"
                    type="text"
                    value={name}
                    maxLength={14}
                    placeholder={`لاعب ${ar(index + 1)}`}
                    onChange={(event) => setName(index, event.target.value)}
                />
            </label>)}
        </div>

        <ModePicks value={modeId} onChange={setModeId} />
        <CategoryPicks value={categoryId} onChange={setCategoryId} />
        <DifficultyPicks value={difficulty} onChange={setStoredLevel} />

        <ul className="gh-rules">
            <li>الجولة: {ar(available)} سؤالًا × {ar(count)} لاعبين = {ar(turns)} دور.</li>
            <li>كل لاعب بياخد {ar(2)} محاولتين و{ar(3)} تلميحات في كل سؤال.</li>
            <li>الترتيب النهائي بنقاط كل لاعب بعد آخر دور.</li>
        </ul>

        {available === 0
            ? <p className="gh-note">مفيش أسئلة متاحة بالاختيار ده.</p>
            : <Link
                className="gh-btn gh-btn--gold"
                to="/question"
                onClick={() => startParty(players, modeId, categoryId, difficulty)}
            >ابدأ، دور {players[0]?.trim() || 'لاعب 1'}</Link>}
    </div>;
}
