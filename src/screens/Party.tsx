import React from 'react';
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

const EMPTY_NAMES = ['', '', '', '', '', '', '', ''];
const QUESTIONS_PER_PLAYER = 2;
const NAME_MAX = 14;

export function PartyScreen() {
    const { startParty } = useQuiz();
    // الأسماء وعدد اللاعبين محفوظين على الجهاز، فالمرة الجاية يلاقيهم موجودين.
    const [savedNames, setSavedNames] = useLocalState<string[]>('ghiz.party.names.v1', EMPTY_NAMES);
    const [savedCount, setSavedCount] = useLocalState<number>('ghiz.party.count.v1', MIN_PLAYERS);
    const [modeId, setModeId] = React.useState<ModeId>('quick');
    const [categoryId, setCategoryId] = React.useState<CategoryId | 'mixed'>('mixed');
    const [storedLevel, setStoredLevel] = useLocalState<Difficulty | 'all'>('ghiz.level.v1', 'all');
    const difficulty: Difficulty | 'all' = DIFFICULTIES.some((item) => item.value === storedLevel) ? storedLevel : 'all';

    const names = React.useMemo(() => {
        const base = Array.isArray(savedNames) ? savedNames.slice(0, MAX_PLAYERS) : [];
        return [...base, ...EMPTY_NAMES].slice(0, MAX_PLAYERS);
    }, [savedNames]);

    const rawCount = Number(savedCount);
    const count = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Number.isFinite(rawCount) ? Math.round(rawCount) : MIN_PLAYERS));
    const mode = MODES.find((item) => item.id === modeId) ?? MODES[0];
    const available = availableCount(modeId, categoryId, difficulty);
    const wanted = Math.max(mode.target, count * QUESTIONS_PER_PLAYER);
    const questions = Math.min(available, wanted);
    const players = names.slice(0, count);
    const enough = questions >= count * QUESTIONS_PER_PLAYER;

    const setName = (index: number, value: string) => {
        const next = [...names];
        next[index] = value.slice(0, NAME_MAX);
        setSavedNames(next);
    };

    const setCount = (next: number) => setSavedCount(Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, next)));

    return <div className="gh-screen">
        <h2 className="gh-section__title">مع بعض على نفس الجهاز</h2>
        <p className="gh-section__sub">2 إلى 8 لاعبين، نفس الأسئلة، وكل واحد بيجاوب في دوره على نفس الموبايل.</p>

        <div className="gh-picks" role="group" aria-label="عدد اللاعبين">
            <button
                type="button"
                className="gh-pick"
                onClick={() => setCount(count - 1)}
                disabled={count <= MIN_PLAYERS}
            >− لاعب</button>
            <span className="gh-pick" data-active="true" aria-live="polite">{ar(count)} لاعبين</span>
            {count < MAX_PLAYERS && <button type="button" className="gh-pick" onClick={() => setCount(count + 1)}>+ لاعب</button>}
        </div>

        <div className="gh-names">
            {players.map((name, index) => <label key={index} className="gh-field">
                <span className="gh-field__label">اسم اللاعب {ar(index + 1)}</span>
                <input
                    className="gh-input"
                    type="text"
                    value={name}
                    maxLength={NAME_MAX}
                    placeholder={`لاعب ${ar(index + 1)}`}
                    onChange={(event) => setName(index, event.target.value)}
                />
            </label>)}
        </div>
        {names.some((name) => name.trim().length > 0) && <button
            type="button"
            className="gh-btn gh-btn--ghost"
            onClick={() => setSavedNames(EMPTY_NAMES)}
        >امسح الأسماء</button>}

        <ModePicks value={modeId} onChange={setModeId} />
        <CategoryPicks value={categoryId} onChange={setCategoryId} />
        <DifficultyPicks value={difficulty} onChange={setStoredLevel} />

        <ul className="gh-rules">
            <li>الجولة: {ar(questions)} سؤالًا × {ar(count)} لاعبين = {ar(questions * count)} دور.</li>
            <li>كل لاعب بياخد {ar(QUESTIONS_PER_PLAYER)} محاولتين و{ar(3)} تلميحات في كل سؤال.</li>
            <li>الترتيب النهائي بنقاط كل لاعب بعد آخر دور.</li>
        </ul>

        {!enough && questions > 0 && <p className="gh-note">
            الأسئلة المتاحة أقل من {ar(QUESTIONS_PER_PLAYER)} لكل لاعب، فالجولة هتكون {ar(questions)} سؤالًا بس.
        </p>}

        {questions === 0
            ? <p className="gh-note">مفيش أسئلة متاحة بالاختيار ده.</p>
            : <Link
                className="gh-btn gh-btn--gold"
                to="/question"
                onClick={() => startParty(players, modeId, categoryId, difficulty)}
            >ابدأ، دور {players[0]?.trim() || 'لاعب 1'}</Link>}
    </div>;
}
