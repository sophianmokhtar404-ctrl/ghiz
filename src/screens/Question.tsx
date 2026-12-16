import React from 'react';
import { AppLink as Link } from '../ui/router';
import { MAX_ATTEMPTS_PER_QUESTION, MODES } from '../config';
import { secondsForDifficulty } from '../competition/config';
import { AnswerFlow } from '../components/AnswerFlow';
import { CrownIcon, TrophyIcon } from '../components/Icons';
import { ar, arNumber } from '../lib/format';
import { DEMO_RUN_REWARD, EMPTY_WALLET, applyGrant } from '../prizes/rewards';
import { currentTurn, questionById, questionsInRun } from '../quiz/run';
import { playerById } from '../quiz/room';
import { useQuiz } from '../quiz/QuizProvider';
import { channelLink, track } from '../analytics';

function Scoreboard() {
    const { run } = useQuiz();
    const rows = [...run.room.players].sort((a, b) => (run.points[b.id] ?? 0) - (run.points[a.id] ?? 0));
    const topPoints = run.points[rows[0]?.id ?? ''] ?? 0;
    return <ol className="gh-ranks">
        {rows.map((player, index) => <li key={player.id} className="gh-rank" data-top={(run.points[player.id] ?? 0) === topPoints}>
            <span className="gh-rank__place">{(run.points[player.id] ?? 0) === topPoints ? <CrownIcon /> : ar(index + 1)}</span>
            <span className="gh-rank__avatar" aria-hidden="true">{player.name.slice(0, 1)}</span>
            <span className="gh-rank__name">{player.name}
                <span className="gh-rank__country">صح: {ar(run.solved[player.id] ?? 0)}</span>
            </span>
            <span className="gh-rank__points">{arNumber(run.points[player.id] ?? 0)}</span>
        </li>)}
    </ol>;
}

function RunResults() {
    const { run, start, progress } = useQuiz();
    const grant = applyGrant(EMPTY_WALLET, DEMO_RUN_REWARD);
    const party = run.room.mode === 'local';
    const ranked = [...run.room.players].sort((a, b) => (run.points[b.id] ?? 0) - (run.points[a.id] ?? 0));
    const winner = party ? ranked[0] : null;
    const topPoints = winner ? run.points[winner.id] ?? 0 : 0;
    const tie = party && ranked.filter((player) => (run.points[player.id] ?? 0) === topPoints).length > 1;
    const soloSolved = run.solved[run.room.players[0].id] ?? 0;
    const totalQuestions = questionsInRun(run);

    return <div className="gh-screen">
        <h2 className="gh-section__title">نتيجة الجولة</h2>

        {party ? <div className="gh-score">
            <span className="gh-score__big">{tie ? 'تعادل' : winner ? winner.name : ''}</span>
            <span className="gh-score__sub">{tie ? `كل واحد بـ${arNumber(topPoints)} نقطة` : `الفايز بـ${arNumber(topPoints)} نقطة`}</span>
        </div> : <div className="gh-score">
            <span className="gh-score__big">{ar(soloSolved)} من {ar(totalQuestions)}</span>
            <span className="gh-score__sub">نقاط الجولة: {arNumber(run.points[run.room.players[0].id] ?? 0)}، وأفضل جولة: {ar(progress.bestRun)}</span>
        </div>}

        {party && <Scoreboard />}

        <div className="gh-card">
            <span className="gh-card__title">مكافأة إتمام الجولة</span>
            <span className="gh-card__blurb">+{ar(grant.hints)} تلميح من {DEMO_RUN_REWARD.sponsor}</span>
            <span className="gh-note">محاكاة: مفيش راعٍ حقيقي ولا استلام في النسخة الأولى. المكافآت محاولات وتلميحات فقط، ومش بتتحول لنقد.</span>
        </div>

        <div className="gh-actions">
            {party
                ? <Link className="gh-btn gh-btn--gold" to="/party">جولة جديدة</Link>
                : <button type="button" className="gh-btn gh-btn--gold" onClick={() => start(run.modeId)}>جولة جديدة</button>}
            <Link className="gh-btn gh-btn--ghost" to="/leaders">المتصدرون</Link>
            <Link className="gh-btn gh-btn--ghost" to="/">الرئيسية</Link>
            <a
                className="gh-btn gh-btn--ghost"
                href={channelLink()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('channel_click', { placement: 'result', channel: 'youtube' })}
            >قناتنا على يوتيوب</a>
        </div>
    </div>;
}

export function QuestionScreen() {
    const { run, finished, record, next, spendHint } = useQuiz();
    const mode = MODES.find((item) => item.id === run.modeId) ?? MODES[0];

    if (run.turns.length === 0) {
        return <div className="gh-screen">
            <h2 className="gh-section__title">السؤال</h2>
            <p className="gh-note">مفيش أسئلة جاهزة للجولة دي. اختار وضع أو مستوى تاني من المسابقة.</p>
            <Link className="gh-btn gh-btn--gold" to="/play">المسابقة</Link>
        </div>;
    }

    if (finished) return <RunResults />;

    const turn = currentTurn(run);
    const question = turn ? questionById(turn.questionId) : undefined;
    if (!turn || !question) return <RunResults />;

    const party = run.room.mode === 'local';
    const player = playerById(run.room, turn.playerId);
    const perQuestion = run.room.players.length;
    const questionNo = Math.floor(run.index / perQuestion) + 1;
    const totalQuestions = questionsInRun(run);
    const nextTurn = run.turns[run.index + 1];
    const nextPlayer = nextTurn ? playerById(run.room, nextTurn.playerId) : null;
    const last = run.index === run.turns.length - 1;

    return <div className="gh-screen">
        <div className="gh-runbar">
            <span>سؤال {ar(questionNo)} من {ar(totalQuestions)}</span>
            <span>{mode.title}</span>
            {party ? <span>دور {player.name}</span> : <span>صح: {ar(run.solved[player.id] ?? 0)}</span>}
        </div>
        {party && <p className="gh-turn">الدور على <strong>{player.name}</strong>، سلّم الموبايل له.</p>}
        <AnswerFlow
            key={`${turn.questionId}-${turn.playerId}`}
            question={question}
            attempts={MAX_ATTEMPTS_PER_QUESTION}
            hintsLeft={run.hintsLeft[turn.playerId] ?? 0}
            seconds={secondsForDifficulty(question.difficulty)}
            onUseHint={spendHint}
            onResolved={(solved, usedHint, attemptsUsed) => { record(solved, usedHint, attemptsUsed); }}
            footer={<button type="button" className="gh-btn gh-btn--gold" onClick={next}>
                {last ? 'شوف النتيجة' : party && nextPlayer ? `التالي: ${nextPlayer.name}` : 'السؤال التالي'}
            </button>}
        />
    </div>;
}
