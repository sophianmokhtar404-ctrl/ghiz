import React, { useEffect, useRef, useState } from 'react';
import { AdSlot } from './AdSlot';
import { QUESTION_SECONDS } from '../config';
import { ar, arNumber } from '../lib/format';
import { answerIndex, isCorrect } from '../data/questions';
import type { Question } from '../types';

type Props = {
    question: Question;
    attempts: number;
    hintsLeft: number;
    onUseHint?: () => void;
    onResolved: (solved: boolean, usedHint: boolean, attemptsUsed: number) => void;
    seconds?: number;
    compact?: boolean;
    footer?: React.ReactNode;
};

const DIFFICULTY_CLASS: Record<string, string> = {
    'سهل': 'gh-badge gh-badge--easy',
    'متوسط': 'gh-badge gh-badge--mid',
    'فوق المتوسط': 'gh-badge gh-badge--mid',
    'صعب': 'gh-badge gh-badge--hard',
    'صعب جدًا': 'gh-badge gh-badge--hard',
};

export function AnswerFlow({ question, attempts, hintsLeft, onUseHint, onResolved, seconds = QUESTION_SECONDS, compact = false, footer }: Props) {
    const [wrong, setWrong] = useState<number[]>([]);
    const [picked, setPicked] = useState<number | null>(null);
    const [resolved, setResolved] = useState<boolean | null>(null);
    const [hintOpen, setHintOpen] = useState(false);
    const [remaining, setRemaining] = useState(seconds);
    const [timedOut, setTimedOut] = useState(false);
    const done = useRef(false);
    const resolvedHandler = useRef(onResolved);
    resolvedHandler.current = onResolved;

    const finish = (solved: boolean, attemptsUsed: number, usedHint: boolean) => {
        if (done.current) return;
        done.current = true;
        setResolved(solved);
        resolvedHandler.current(solved, usedHint, attemptsUsed);
    };

    useEffect(() => {
        if (!seconds || resolved !== null) return;
        if (remaining <= 0) {
            setTimedOut(true);
            finish(false, wrong.length + 1, hintOpen);
            return;
        }
        const id = setTimeout(() => setRemaining((value) => value - 1), 1000);
        return () => clearTimeout(id);
    }, [remaining, resolved, seconds]);

    const choose = (index: number) => {
        if (resolved !== null || wrong.includes(index)) return;
        setPicked(index);
        if (isCorrect(question, index)) {
            finish(true, wrong.length + 1, hintOpen);
            return;
        }
        const nextWrong = [...wrong, index];
        setWrong(nextWrong);
        if (nextWrong.length >= attempts) finish(false, nextWrong.length, hintOpen);
    };

    const stateFor = (index: number): string => {
        if (resolved !== null && isCorrect(question, index)) return 'correct';
        if (wrong.includes(index)) return 'wrong';
        if (resolved !== null) return 'muted';
        if (picked === index) return 'picked';
        return 'idle';
    };

    const canHint = resolved === null && hintsLeft > 0 && !hintOpen;

    return <div className={compact ? 'gh-flow gh-flow--compact' : 'gh-flow'}>
        {!compact && <div className="gh-timer" aria-label={`الوقت المتبقي ${ar(remaining)} ثانية`}>
            <span className="gh-timer__value">{ar(resolved !== null ? remaining : remaining)}</span>
            <span className="gh-timer__label">ثانية</span>
        </div>}

        {!compact && <div className="gh-goldbar">
            <span>مكافأة الجولة: {arNumber(100)} نقطة</span>
            <span className="gh-goldbar__level">المستوى {ar(1)}</span>
        </div>}

        <div className="gh-panel">
            <p className="gh-question">{question.prompt}</p>
            <div className="gh-meta">
                <span className={DIFFICULTY_CLASS[question.difficulty] ?? 'gh-badge'}>{question.difficulty}</span>
                <span className="gh-meta__item">محاولات: {ar(Math.max(1, attempts - wrong.length))}</span>
                <span className="gh-meta__item">تلميحات: {ar(hintsLeft)}</span>
            </div>
        </div>

        <div className="gh-options">
            {question.choices.map((choice, index) => <button
                key={choice}
                type="button"
                className="gh-option"
                data-state={stateFor(index)}
                onClick={() => choose(index)}
                disabled={resolved !== null || wrong.includes(index)}
            >
                <span className="gh-option__mark">{ar(index + 1)}</span>
                <span className="gh-option__text">{choice}</span>
            </button>)}
        </div>

        {canHint && onUseHint && <button type="button" className="gh-btn gh-btn--ghost" onClick={() => { if (onUseHint()) setHintOpen(true); }}>
            استخدم تلميحًا (متاح {ar(hintsLeft)})
        </button>}

        {hintOpen && resolved === null && <p className="gh-hint">تلميح: {question.hint}</p>}

        {!compact && resolved === null && <AdSlot id="rewarded_attempt" />}

        {resolved !== null && <div className={resolved ? 'gh-feedback gh-feedback--right' : 'gh-feedback gh-feedback--wrong'} role="status">
            <p className="gh-feedback__title">
                {resolved ? 'إجابة صحيحة' : timedOut ? 'انتهى الوقت' : 'خلصت المحاولات'}
            </p>
            {!resolved && <p className="gh-feedback__answer">الإجابة الصحيحة: {question.choices[answerIndex(question)]}</p>}
            <p className="gh-feedback__body">{question.explanation}</p>
            <p className="gh-feedback__source">المصدر: {question.source.name}، {question.source.detail}</p>
        </div>}

        {resolved !== null && footer}
    </div>;
}
