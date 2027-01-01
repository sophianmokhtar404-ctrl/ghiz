import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { COMPETITION } from '../competition/config';
import { bannerText, phaseFor } from '../competition/phase';
import { fetchDailyQuestions, submitAnswers, type DailyQuestion } from '../competition/api';
import { markPlayed, playedTodayLocally, useIdentity } from '../competition/store';
import { getRoomCode } from '../competition/rooms';
import { isCorrect, answerIndex, QUESTIONS } from '../data/questions';
import { pointsFor } from '../competition/daily';
import { CategoryPicks } from '../components/Pickers';
import type { CategoryId, Difficulty, Question } from '../types';
import { todayKey, todayLabel } from '../data/daily';
import { ar, arNumber } from '../lib/format';
import { track } from '../analytics';

type Stage = 'intro' | 'run' | 'done';

// محاولة اترفعت والسيرفر مااستجابش (نت قطع): بنحتفظ بالإجابات على الجهاز عشان
// اللاعب ما يخسرش محاولته اليومية، ويقدر يرفعها تاني من غير ما يلعب من الأول.
const PENDING_KEY = 'ghiz.pending.v1';
type AnswerRow = { qid: string; choice: number; usedMs: number };
type PendingAttempt = { dateKey: string; category: string; answers: AnswerRow[] };

function loadPending(dateKey: string): PendingAttempt | null {
    try {
        const raw = window.localStorage.getItem(PENDING_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as PendingAttempt;
        if (!parsed || parsed.dateKey !== dateKey || !Array.isArray(parsed.answers) || !parsed.answers.length) return null;
        return parsed;
    } catch {
        return null;
    }
}

function savePending(pending: PendingAttempt): void {
    try {
        window.localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    } catch {
        // التخزين ممنوع: مفيش استئناف، بس اللعب نفسه شغال.
    }
}

function clearPending(): void {
    try {
        window.localStorage.removeItem(PENDING_KEY);
    } catch {
        // تجاهل
    }
}
type LoadState = 'loading' | 'ready' | 'error';

// الأسئلة بتيجي من السيرفر (من غير الإجابة الصحيحة)، وبنك الأسئلة المحلي بيتستخدم
// للتفسير والمصدر وبصمة التحقق بس. النقط النهائية بتيجي من السيرفر.
function toQuestion(item: DailyQuestion): Question {
    const local = QUESTIONS.find((question) => question.id === item.qid);
    return {
        id: item.qid,
        category: (local?.category ?? 'trivia') as CategoryId,
        prompt: item.prompt,
        choices: item.choices,
        answerHash: local?.answerHash ?? '',
        hint: local?.hint ?? '',
        explanation: local?.explanation ?? '',
        source: local?.source ?? { name: '', detail: '' },
        difficulty: (item.difficulty as Difficulty) ?? 'سهل',
        review: 'منشور',
    };
}

export function DailyScreen({ sandbox = false }: { sandbox?: boolean } = {}) {
    const { identity } = useIdentity();
    const [categoryId, setCategoryId] = useState<CategoryId | 'mixed'>('mixed');
    const [daily, setDaily] = useState<DailyQuestion[] | null>(null);
    const [load, setLoad] = useState<LoadState>('loading');
    const [reloadKey, setReloadKey] = useState(0);
    const [stage, setStage] = useState<Stage>('intro');
    const [index, setIndex] = useState(0);
    const [wrong, setWrong] = useState<number[]>([]);
    const [resolved, setResolved] = useState<null | boolean>(null);
    const [secondsLeft, setSecondsLeft] = useState(10);
    const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'ok' | 'duplicate' | 'error'>('idle');
    const [serverPoints, setServerPoints] = useState<number | null>(null);
    const [pending, setPending] = useState<PendingAttempt | null>(null);
    const totals = useRef({ points: 0, ms: 0 });
    const timedOut = useRef(false);
    const log = useRef<{ qid: string; choice: number; usedMs: number; correct: boolean }[]>([]);
    const startedAt = useRef(Date.now());
    const dayKey = sandbox ? `SANDBOX-${todayKey()}` : todayKey();
    const phase = phaseFor(todayKey());
    const banner = bannerText(phase, todayKey());
    const canPlay = sandbox || phase === 'opening' || phase === 'cash';
    const playedToday = sandbox ? false : playedTodayLocally();

    const questions = useMemo(() => (daily ?? []).map(toQuestion), [daily]);

    useEffect(() => {
        if (sandbox) return;
        setPending(loadPending(todayKey()));
    }, [sandbox]);
    const secondsFor = (question: Question) => daily?.find((item) => item.qid === question.id)?.seconds ?? 10;

    useEffect(() => {
        if (!identity) return;
        let alive = true;
        setLoad('loading');
        fetchDailyQuestions(todayKey(), categoryId)
            .then((items) => {
                if (!alive) return;
                setDaily(items);
                setLoad(items.length ? 'ready' : 'error');
            })
            .catch(() => {
                if (alive) setLoad('error');
            });
        return () => {
            alive = false;
        };
    }, [identity, categoryId, reloadKey]);

    const question = questions[index];

    const resolve = (solved: boolean, attemptsUsed: number, choice: number) => {
        if (resolved !== null || !question) return;
        const gained = solved ? pointsFor(question, attemptsUsed) : 0;
        const usedMs = Date.now() - startedAt.current;
        totals.current.points += gained;
        totals.current.ms += usedMs;
        log.current.push({ qid: question.id, choice, usedMs, correct: solved });
        setResolved(solved);
    };

    useEffect(() => {
        if (stage !== 'run' || resolved !== null) return;
        if (secondsLeft <= 0) {
            timedOut.current = true;
            resolve(false, 1, -1);
            return;
        }
        const id = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
        return () => clearTimeout(id);
    }, [secondsLeft, resolved, stage]);

    const start = () => {
        if (!questions.length) return;
        totals.current = { points: 0, ms: 0 };
        log.current = [];
        startedAt.current = Date.now();
        setServerPoints(null);
        setIndex(0);
        setWrong([]);
        setResolved(null);
        timedOut.current = false;
        setSecondsLeft(secondsFor(questions[0]));
        setSubmitState('idle');
        setStage('run');
        track('daily_start', { questions: questions.length });
    };

    const choose = (choice: number) => {
        if (resolved !== null || wrong.includes(choice) || !question) return;
        if (isCorrect(question, choice)) {
            resolve(true, wrong.length + 1, choice);
            return;
        }
        setWrong([choice]);
        resolve(false, 1, choice);
    };

    const send = async (payload: PendingAttempt) => {
        if (!identity) return;
        setSubmitState('sending');
        try {
            const result = await submitAnswers({
                identity,
                dateKey: payload.dateKey,
                category: payload.category,
                answers: payload.answers,
                roomCode: getRoomCode(),
            });
            clearPending();
            setPending(null);
            markPlayed(payload.dateKey);
            setServerPoints(result.points);
            setSubmitState('ok');
        } catch (error) {
            const code = error instanceof Error ? error.message : 'error';
            if (code === 'already_played') {
                clearPending();
                setPending(null);
                markPlayed(payload.dateKey);
                setSubmitState('duplicate');
            } else {
                setSubmitState('error');
            }
        }
    };

    const finish = async () => {
        setStage('done');
        track('daily_complete', { questions: log.current.length });
        if (!identity) return;
        const payload: PendingAttempt = { dateKey: dayKey, category: categoryId, answers: log.current };
        savePending(payload);
        setPending(payload);
        await send(payload);
    };

    const resume = async () => {
        const payload = pending ?? loadPending(dayKey);
        if (!payload) return;
        setStage('done');
        setPending(payload);
        await send(payload);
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
        setSecondsLeft(secondsFor(nextQuestion));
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

            {load === 'loading' && <p className="gh-note">بنجهّز أسئلة النهاردة…</p>}
            {load === 'error' && <div className="gh-card">
                <span className="gh-card__title">مش قادرين نجيب أسئلة النهاردة</span>
                <span className="gh-card__blurb">اتأكد من الإنترنت وجرب تاني.</span>
                <button type="button" className="gh-btn gh-btn--ghost" onClick={() => setReloadKey((value) => value + 1)}>جرّب تاني</button>
            </div>}

            {!canPlay
                ? <p className="gh-note">{phase === 'before' ? 'الأوضاع المجانية شغالة عادي من الرئيسية لحد ما المسابقة تفتح.' : 'المسابقة خلصت، بس الترتيب لسه موجود.'}</p>
                : pending
                    ? <div className="gh-card">
                        <span className="gh-card__title">عندك محاولة النهاردة ما اتسجلتش</span>
                        <span className="gh-card__blurb">إجاباتك محفوظة على جهازك. ارفعها تاني من غير ما تلعب من الأول — محاولتك اليومية لسه مكانها.</span>
                        <button type="button" className="gh-btn gh-btn--gold" onClick={resume}>ارفع المحاولة</button>
                    </div>
                : playedToday
                    ? <div className="gh-card">
                        <span className="gh-card__title">لعبت النهاردة</span>
                        <span className="gh-card__blurb">محاولة واحدة كل يوم، والسيرفر هو اللي بيمنع التانية. ارجع بكرة.</span>
                        <Link className="gh-btn gh-btn--ghost" to="/leaders">شوف ترتيب الشهر</Link>
                    </div>
                    : load === 'ready' && <button type="button" className="gh-btn gh-btn--gold" onClick={start}>ابدأ أسئلة النهاردة</button>}
            {!canPlay && <Link className="gh-btn gh-btn--ghost" to="/leaders">شوف الترتيب</Link>}

            <ul className="gh-rules">
                <li>{ar(COMPETITION.dailyQuestions)} أسئلة كل يوم، الترتيب من الأسهل للأصعب.</li>
                <li>وقت السؤال بيتحدد من صعوبته: 10 ثواني للسهل والمتوسط، و15 ثانية لفوق المتوسط والصعب والصعب جدًا. لو الوقت خلص السؤال بيتحسب غلط وبينتقل للي بعده تلقائيًا.</li>
                <li>لو فيه تساوي في الإجابات الصح، الفايز بيتحدد بقرعة.</li>
                <li>الترتيب بيتصفّر أول كل شهر، والنقاط بتتجمع على مدار الشهر.</li>
            </ul>

            <Link className="gh-btn gh-btn--ghost" to="/rules">شروط المسابقة كاملة</Link>
        </div>;
    }

    if (stage === 'done') {
        return <div className="gh-screen">
            <h2 className="gh-section__title">خلصت مسابقة النهاردة</h2>
            <div className="gh-score">
                <span className="gh-score__big">{arNumber(serverPoints ?? totals.current.points)} نقطة</span>
                {totals.current.ms > 0 && <span className="gh-score__sub">وقتك: {ar(Math.round(totals.current.ms / 1000))} ثانية</span>}
            </div>

            <p className="gh-note">
                {submitState === 'sending' && 'بنرفع نتيجتك للسيرفر…'}
                {submitState === 'ok' && 'النتيجة اتسجلت على السيرفر وظهرت في ترتيب الشهر.'}
                {submitState === 'duplicate' && 'السيرفر رفض المحاولة: إنت لعبت النهاردة بالفعل.'}
                {submitState === 'error' && 'مش قادرين نرفع النتيجة دلوقتي — إجاباتك محفوظة على جهازك ومحاولتك اليومية لسه مكانها. جرّب ترفعها تاني.'}
            </p>

            {submitState === 'error' && <button type="button" className="gh-btn gh-btn--gold" onClick={resume}>جرّب ترفع المحاولة تاني</button>}

            <div className="gh-card">
                <span className="gh-card__title">تابع يوميات مصر على يوتيوب</span>
                <span className="gh-card__blurb">الاشتراك مش شرط للعب ولا للدخول في الترتيب، ومفيش نقط بتتضاف عليه.</span>
                <a className="gh-btn gh-btn--ghost" href={COMPETITION.subscribeUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('channel_click', { placement: 'daily_result', channel: 'youtube' })}>اشترك في القناة</a>
            </div>

            <div className="gh-actions">
                {getRoomCode() && <Link className="gh-btn gh-btn--gold" to="/room">ترتيب الغرفة</Link>}
                <Link className="gh-btn gh-btn--gold" to="/leaders">ترتيب الشهر</Link>
                <Link className="gh-btn gh-btn--ghost" to="/rules">الشروط</Link>
                <Link className="gh-btn gh-btn--ghost" to="/">الرئيسية</Link>
            </div>
        </div>;
    }

    if (!question) {
        return <div className="gh-screen"><p className="gh-note">بنجهّز الأسئلة…</p></div>;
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
