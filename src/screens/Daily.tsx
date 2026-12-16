import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { COMPETITION } from '../competition/config';
import { buildDailyQuestions, daysLeftInMonth, pointsFor } from '../competition/daily';
import { useCompetition } from '../competition/store';
import { answerIndex, isCorrect } from '../data/questions';
import { todayLabel } from '../data/daily';
import { ar, arNumber } from '../lib/format';
import { track } from '../analytics';

type Stage = 'intro' | 'run' | 'done';

export function DailyScreen() {
    const { player, playedToday, recordResult, addBonus } = useCompetition();
    const questions = useMemo(() => buildDailyQuestions(), []);
    const [stage, setStage] = useState<Stage>('intro');
    const [index, setIndex] = useState(0);
    const [wrong, setWrong] = useState<number[]>([]);
    const [resolved, setResolved] = useState<null | boolean>(null);
    const [secondsLeft, setSecondsLeft] = useState(COMPETITION.questionSeconds);
    const [screenshotSent, setScreenshotSent] = useState(false);
    const totals = useRef({ points: 0, ms: 0 });
    const startedAt = useRef(Date.now());

    const question = questions[index];

    const resolve = (solved: boolean, attemptsUsed: number) => {
        if (resolved !== null) return;
        const gained = solved ? pointsFor(question, attemptsUsed) : 0;
        totals.current.points += gained;
        totals.current.ms += Date.now() - startedAt.current;
        setResolved(solved);
    };

    useEffect(() => {
        if (stage !== 'run' || resolved !== null) return;
        if (secondsLeft <= 0) {
            resolve(false, wrong.length + 1);
            return;
        }
        const id = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
        return () => clearTimeout(id);
    }, [secondsLeft, resolved, stage]);

    const start = () => {
        totals.current = { points: 0, ms: 0 };
        startedAt.current = Date.now();
        setIndex(0);
        setWrong([]);
        setResolved(null);
        setSecondsLeft(COMPETITION.questionSeconds);
        setStage('run');
        track('daily_start', { questions: questions.length });
    };

    const choose = (choice: number) => {
        if (resolved !== null || wrong.includes(choice)) return;
        if (isCorrect(question, choice)) {
            resolve(true, wrong.length + 1);
            return;
        }
        const nextWrong = [...wrong, choice];
        setWrong(nextWrong);
        if (nextWrong.length >= 2) resolve(false, nextWrong.length);
    };

    const next = () => {
        if (index + 1 >= questions.length) {
            recordResult({ points: totals.current.points, totalMs: totals.current.ms });
            setStage('done');
            track('daily_complete', { points: totals.current.points, ms: totals.current.ms });
            return;
        }
        setIndex(index + 1);
        setWrong([]);
        setResolved(null);
        setSecondsLeft(COMPETITION.questionSeconds);
        startedAt.current = Date.now();
    };

    if (!player) {
        return <div className="gh-screen">
            <h2 className="gh-section__title">مسابقة اليوم</h2>
            <p className="gh-section__sub">قبل ما تلعب، محتاجين اسمك وموبايلك عشان نعرف نحسبك في الترتيب.</p>
            <Link className="gh-btn gh-btn--gold" to="/account">سجّل حسابك</Link>
        </div>;
    }

    if (stage === 'intro') {
        return <div className="gh-screen">
            <h2 className="gh-section__title">مسابقة اليوم</h2>
            <p className="gh-section__sub">{todayLabel()}، محاولة واحدة في اليوم</p>

            <div className="gh-card gh-card--prize">
                <span className="gh-card__title">جايزة الشهر {arNumber(COMPETITION.totalMonthly)} جنيه</span>
                <span className="gh-card__blurb">
                    الأول {arNumber(COMPETITION.distribution[0])} · التاني {arNumber(COMPETITION.distribution[1])} · التالت {arNumber(COMPETITION.distribution[2])}
                </span>
                <span className="gh-note">{ar(COMPETITION.months)} شهور بس، والمشاركة مجانية تمامًا.</span>
            </div>

            {playedToday
                ? <div className="gh-card">
                    <span className="gh-card__title">لعبت النهاردة</span>
                    <span className="gh-card__blurb">محاولة واحدة كل يوم. ارجع بكرة ونقاطك بتتجمع على مدار الشهر.</span>
                    <Link className="gh-btn gh-btn--ghost" to="/leaders">شوف ترتيب الشهر</Link>
                </div>
                : <button type="button" className="gh-btn gh-btn--gold" onClick={start}>ابدأ أسئلة النهاردة</button>}

            <ul className="gh-rules">
                <li>{ar(COMPETITION.dailyQuestions)} أسئلة كل يوم، الترتيب من الأسهل للأصعب.</li>
                <li>لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولتين. من أول محاولة نقطتين كاملتين، من التانية النص.</li>
                <li>التعادل بيتحل بالأسرع: مجموع وقت إجاباتك هو الفيصل.</li>
                <li>الترتيب بيتصفّر أول كل شهر، والنقاط بتتجمع على مدار الشهر.</li>
            </ul>

            <Link className="gh-btn gh-btn--ghost" to="/rules">شروط المسابقة كاملة</Link>
        </div>;
    }

    if (stage === 'done') {
        return <div className="gh-screen">
            <h2 className="gh-section__title">خلصت مسابقة النهاردة</h2>
            <div className="gh-score">
                <span className="gh-score__big">{arNumber(totals.current.points)} نقطة</span>
                <span className="gh-score__sub">وقتك: {ar(Math.round(totals.current.ms / 1000))} ثانية</span>
            </div>

            <div className="gh-card">
                <span className="gh-card__title">اشترك في القناة وخد {ar(COMPETITION.subscribeBonus)} نقطة</span>
                <span className="gh-card__blurb">اشترك في يوميات مصر على يوتيوب، وابعت سكرين شوت للاشتراك، والنقط بتتضاف.</span>
                <a className="gh-btn gh-btn--ghost" href={COMPETITION.subscribeUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('channel_click', { placement: 'daily_result', channel: 'youtube' })}>اشترك في القناة</a>
                {screenshotSent
                    ? <span className="gh-note">اتضافت {ar(COMPETITION.subscribeBonus)} نقطة. شكرًا!</span>
                    : <button type="button" className="gh-btn gh-btn--gold" onClick={() => { addBonus(COMPETITION.subscribeBonus); setScreenshotSent(true); track('subscribe_bonus', {}); }}>بعت السكرين شوت، ضيف النقط</button>}
            </div>

            <div className="gh-actions">
                <Link className="gh-btn gh-btn--gold" to="/leaders">ترتيب الشهر</Link>
                <Link className="gh-btn gh-btn--ghost" to="/rules">الشروط</Link>
                <Link className="gh-btn gh-btn--ghost" to="/">الرئيسية</Link>
            </div>
        </div>;
    }

    const answerAt = answerIndex(question);

    return <div className="gh-screen">
        <div className="gh-runbar">
            <span>سؤال {ar(index + 1)} من {ar(questions.length)}</span>
            <span>{question.difficulty}</span>
            <span>{ar(secondsLeft)} ثانية</span>
        </div>

        <div className="gh-panel">
            <p className="gh-question">{question.prompt}</p>
            <div className="gh-meta">
                <span className="gh-badge">{question.difficulty}</span>
                <span className="gh-meta__item">محاولات: {ar(Math.max(1, 2 - wrong.length))}</span>
                <span className="gh-meta__item">نقاطك: {arNumber(totals.current.points)}</span>
            </div>
        </div>

        <div className="gh-options">
            {question.choices.map((choice, choiceIndex) => <button
                key={choice}
                type="button"
                className="gh-option"
                data-state={resolved !== null && choiceIndex === answerAt ? 'correct' : wrong.includes(choiceIndex) ? 'wrong' : resolved !== null ? 'muted' : 'idle'}
                disabled={resolved !== null || wrong.includes(choiceIndex)}
                onClick={() => choose(choiceIndex)}
            ><span className="gh-option__mark">{ar(choiceIndex + 1)}</span><span className="gh-option__text">{choice}</span></button>)}
        </div>

        {resolved !== null && <div className={resolved ? 'gh-feedback gh-feedback--right' : 'gh-feedback gh-feedback--wrong'} role="status">
            <p className="gh-feedback__title">{resolved ? 'إجابة صحيحة' : 'معلش، الإجابة كانت:'}</p>
            <p className="gh-feedback__body">{question.explanation}</p>
            <p className="gh-note">المصدر: {question.source.name}</p>
            <button type="button" className="gh-btn gh-btn--gold" onClick={next}>
                {index + 1 >= questions.length ? 'شوف النتيجة' : 'السؤال التالي'}
            </button>
        </div>}
    </div>;
}
