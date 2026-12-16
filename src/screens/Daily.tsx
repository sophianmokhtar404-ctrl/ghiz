import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { COMPETITION, secondsForDifficulty } from '../competition/config';
import { buildDailyQuestions, pointsFor } from '../competition/daily';
import { bannerText, phaseFor } from '../competition/phase';
import { submitAttempt, claimBonus } from '../competition/api';
import { markPlayed, playedTodayLocally, useIdentity } from '../competition/store';
import { getRoomCode } from '../competition/rooms';
import { isCorrect, answerIndex } from '../data/questions';
import { CategoryPicks } from '../components/Pickers';
import type { CategoryId } from '../types';
import { todayKey, todayLabel } from '../data/daily';
import { ar, arNumber } from '../lib/format';
import { track } from '../analytics';

type Stage = 'intro' | 'run' | 'done';

export function DailyScreen({ sandbox = false }: { sandbox?: boolean } = {}) {
    const { identity } = useIdentity();
    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');
    const questions = useMemo(() => buildDailyQuestions(todayKey(), categoryId), [categoryId]);
    const [stage, setStage] = useState<Stage>('intro');
    const [index, setIndex] = useState(0);
    const [wrong, setWrong] = useState<number[]>([]);
    const [resolved, setResolved] = useState<null | boolean>(null);
    const [secondsLeft, setSecondsLeft] = useState(10);
    const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'ok' | 'duplicate' | 'error'>('idle');
    const [bonusState, setBonusState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
    const totals = useRef({ points: 0, ms: 0 });
    const timedOut = useRef(false);
    const log = useRef<{ level: string; seconds: number; usedMs: number; correct: boolean }[]>([]);
    const startedAt = useRef(Date.now());
    const dayKey = sandbox ? `SANDBOX-${todayKey()}` : todayKey();
    const phase = phaseFor(todayKey());
    const banner = bannerText(phase, todayKey());
    const canPlay = sandbox || phase === 'opening' || phase === 'cash';
    const playedToday = sandbox ? false : playedTodayLocally();

    const question = questions[index];

    const resolve = (solved: boolean, attemptsUsed: number) => {
        if (resolved !== null) return;
        const gained = solved ? pointsFor(question, attemptsUsed) : 0;
        const usedMs = Date.now() - startedAt.current;
        totals.current.points += gained;
        totals.current.ms += usedMs;
        log.current.push({ level: question.difficulty, seconds: secondsForDifficulty(question.difficulty), usedMs, correct: solved });
        setResolved(solved);
    };

    useEffect(() => {
        if (stage !== 'run' || resolved !== null) return;
        if (secondsLeft <= 0) {
            timedOut.current = true;
            resolve(false, 1);
            return;
        }
        const id = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
        return () => clearTimeout(id);
    }, [secondsLeft, resolved, stage]);

    const start = () => {
        totals.current = { points: 0, ms: 0 };
        log.current = [];
        startedAt.current = Date.now();
        setIndex(0);
        setWrong([]);
        setResolved(null);
        timedOut.current = false;
        setSecondsLeft(secondsForDifficulty(questions[0]?.difficulty ?? 'سهل'));
        setSubmitState('idle');
        setStage('run');
        track('daily_start', { questions: questions.length });
    };

    const choose = (choice: number) => {
        if (resolved !== null || wrong.includes(choice)) return;
        if (isCorrect(question, choice)) {
            resolve(true, wrong.length + 1);
            return;
        }
        setWrong([choice]);
        resolve(false, 1);
    };

    const finish = async () => {
        setStage('done');
        markPlayed(dayKey);
        track('daily_complete', { points: totals.current.points, ms: totals.current.ms });
        if (!identity) return;
        setSubmitState('sending');
        try {
            await submitAttempt({ identity, dateKey: dayKey, points: totals.current.points, totalMs: totals.current.ms, category: categoryId, roomCode: getRoomCode(), times: log.current });
            setSubmitState('ok');
        } catch (error) {
            const code = error instanceof Error ? error.message : 'error';
            setSubmitState(code === 'already_played' ? 'duplicate' : 'error');
        }
    };

    const next = () => {
        if (index + 1 >= questions.length) {
            void finish();
            return;
        }
        const nextQuestion = questions[index + 1];
        setIndex(index + 1);
        setWrong([]);
        setResolved(null);
        setSecondsLeft(secondsForDifficulty(nextQuestion?.difficulty ?? 'سهل'));
        startedAt.current = Date.now();
    };

    useEffect(() => {
        if (!timedOut.current || resolved === null) return;
        const id = setTimeout(() => {
            timedOut.current = false;
            next();
        }, 1400);
        return () => clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resolved]);

    const claimSubscribeBonus = async () => {
        if (!identity) return;
        setBonusState('sending');
        try {
            await claimBonus({ identity, dateKey: dayKey });
            setBonusState('ok');
            track('subscribe_bonus', {});
        } catch {
            setBonusState('error');
        }
    };

    if (!identity) {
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
                <span className="gh-card__title">{banner.title}</span>
                <span className="gh-card__blurb">{banner.blurb}</span>
                <span className="gh-note">{banner.note}</span>
            </div>

            {canPlay && !playedToday && <h3 className="gh-section__title">اختار مجال الأسئلة</h3>}
            {canPlay && !playedToday && <p className="gh-section__sub">5 أسئلة من مجالك + 5 من مجالات تانية، عشان محدش يحتكر الجايزة بمجال واحد.</p>}
            {canPlay && !playedToday && <CategoryPicks value={categoryId} onChange={setCategoryId} />}

            {!canPlay
                ? <p className="gh-note">{phase === 'before' ? 'الأوضاع المجانية شغالة عادي من الرئيسية لحد ما المسابقة تفتح.' : 'المسابقة خلصت، بس الترتيب لسه موجود.'}</p>
                : playedToday
                    ? <div className="gh-card">
                        <span className="gh-card__title">لعبت النهاردة</span>
                        <span className="gh-card__blurb">محاولة واحدة كل يوم، والسيرفر هو اللي بيمنع التانية. ارجع بكرة.</span>
                        <Link className="gh-btn gh-btn--ghost" to="/leaders">شوف ترتيب الشهر</Link>
                    </div>
                    : <button type="button" className="gh-btn gh-btn--gold" onClick={start}>ابدأ أسئلة النهاردة</button>}
            {!canPlay && <Link className="gh-btn gh-btn--ghost" to="/leaders">شوف الترتيب</Link>}

            <ul className="gh-rules">
                <li>{ar(COMPETITION.dailyQuestions)} أسئلة كل يوم، الترتيب من الأسهل للأصعب.</li>
                <li>وقت السؤال بيتحدد من صعوبته: 10 ثواني للسهل والمتوسط، و15 ثانية لفوق المتوسط والصعب والصعب جدًا. لو الوقت خلص السؤال بيتحسب غلط وبينتقل للي بعده تلقائيًا.</li>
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

            <p className="gh-note">
                {submitState === 'sending' && 'بنرفع نتيجتك للسيرفر…'}
                {submitState === 'ok' && 'النتيجة اتسجلت على السيرفر وظهرت في ترتيب الشهر.'}
                {submitState === 'duplicate' && 'السيرفر رفض المحاولة: إنت لعبت النهاردة بالفعل.'}
                {submitState === 'error' && 'مش قادرين نرفع النتيجة دلوقتي. النقط محفوظة على الجهاز، جرّب تفتح الصفحة تاني.'}
            </p>

            <div className="gh-card">
                <span className="gh-card__title">اشترك في القناة وخد {ar(COMPETITION.subscribeBonus)} نقطة</span>
                <span className="gh-card__blurb">اشترك في يوميات مصر على يوتيوب، وابعت سكرين شوت للاشتراك، والنقط بتتضاف.</span>
                <a className="gh-btn gh-btn--ghost" href={COMPETITION.subscribeUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('channel_click', { placement: 'daily_result', channel: 'youtube' })}>اشترك في القناة</a>
                {bonusState === 'ok'
                    ? <span className="gh-note">اتضافت {ar(COMPETITION.subscribeBonus)} نقطة على السيرفر. شكرًا!</span>
                    : <button type="button" className="gh-btn gh-btn--gold" disabled={bonusState === 'sending'} onClick={() => void claimSubscribeBonus()}>بعت السكرين شوت، ضيف النقط</button>}
                {bonusState === 'error' && <span className="gh-note gh-note--error">المكافأة اتاخدت قبل كده الشهر ده، أو السيرفر مش متاح.</span>}
            </div>

            <div className="gh-actions">
                {getRoomCode() && <Link className="gh-btn gh-btn--gold" to="/room">ترتيب الغرفة</Link>}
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
                <span className="gh-meta__item">محاولة واحدة</span>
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
