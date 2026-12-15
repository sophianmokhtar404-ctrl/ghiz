import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useLocalState } from '../ui/localState';
import type { ModeId } from '../config';
import type { CategoryId, Difficulty, Progress } from '../types';
import { buildRun, currentTurn, questionsInRun, type Run } from './run';
import { track } from '../analytics';
import { earnedPoints } from './scoring';
import { createRoom } from './room';

const INITIAL_PROGRESS: Progress = { answered: 0, solved: 0, bestRun: 0, points: 0, seen: [] };
const MAX_SEEN = 300;

type QuizValue = {
    run: Run;
    progress: Progress;
    storageMessage: string;
    finished: boolean;
    start: (modeId: ModeId, categoryId?: CategoryId | 'mixed', difficulty?: Difficulty | 'all') => void;
    startParty: (names: string[], modeId: ModeId, categoryId?: CategoryId | 'mixed', difficulty?: Difficulty | 'all') => void;
    spendHint: () => boolean;
    record: (solved: boolean, usedHint: boolean, attemptsUsed: number) => number;
    next: () => void;
};

const QuizContext = createContext<QuizValue | null>(null);

export function QuizProvider({ children }: { children: React.ReactNode }) {
    const [run, setRun] = useState<Run>(() => buildRun(createRoom('solo', ['أنت']), 'quick'));
    const [stored, setStored, saved] = useLocalState('ghiz.progress.v2', INITIAL_PROGRESS);
    const progress = stored as Progress;

    const saveProgress = useCallback((nextProgress: Progress) => {
        if (saved.ready) setStored(nextProgress);
    }, [saved.ready, setStored]);

    const start = useCallback((modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all') => {
        track('game_start', { mode: modeId, category: categoryId, difficulty, players: 1 });
        setRun(buildRun(createRoom('solo', ['أنت']), modeId, categoryId, difficulty, progress.seen));
    }, [progress.seen]);

    const startParty = useCallback((names: string[], modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all') => {
        track('game_start', { mode: modeId, category: categoryId, difficulty, players: names.length });
        setRun(buildRun(createRoom('local', names), modeId, categoryId, difficulty, progress.seen));
    }, [progress.seen]);

    const spendHint = useCallback(() => {
        let ok = false;
        setRun((current) => {
            const turn = currentTurn(current);
            if (!turn) return current;
            const left = current.hintsLeft[turn.playerId] ?? 0;
            if (left <= 0) return current;
            ok = true;
            return { ...current, hintsLeft: { ...current.hintsLeft, [turn.playerId]: left - 1 } };
        });
        return ok;
    }, []);

    const record = useCallback((solved: boolean, usedHint: boolean, attemptsUsed: number) => {
        let earned = 0;
        setRun((current) => {
            const turn = currentTurn(current);
            if (!turn) return current;
            earned = earnedPoints(solved, attemptsUsed);
            return {
                ...current,
                points: { ...current.points, [turn.playerId]: (current.points[turn.playerId] ?? 0) + earned },
                solved: { ...current.solved, [turn.playerId]: (current.solved[turn.playerId] ?? 0) + (solved ? 1 : 0) },
                results: [...current.results, {
                    turnIndex: current.index,
                    questionId: turn.questionId,
                    playerId: turn.playerId,
                    solved,
                    usedHint,
                    attemptsUsed,
                }],
            };
        });
        const playedId = run.turns[run.index]?.questionId;
        const seen = playedId && !progress.seen.includes(playedId)
            ? [...progress.seen, playedId].slice(-MAX_SEEN)
            : progress.seen;
        if (run.room.mode === 'solo') {
            saveProgress({
                answered: progress.answered + 1,
                solved: progress.solved + (solved ? 1 : 0),
                bestRun: progress.bestRun,
                points: progress.points + earned,
                seen,
            });
        }
        return earned;
    }, [progress, run.room.mode, saveProgress]);

    const next = useCallback(() => {
        if (run.index + 1 >= run.turns.length) {
            const totalPoints = Object.values(run.points).reduce((sum, value) => sum + value, 0);
            const totalSolved = Object.values(run.solved).reduce((sum, value) => sum + value, 0);
            track('game_complete', {
                mode: run.modeId,
                questions: questionsInRun(run),
                solved: totalSolved,
                points: totalPoints,
                players: run.room.players.length,
            });
        }
        setRun((current) => {
            const nextIndex = current.index + 1;
            const best = Math.max(...Object.values(current.solved), 0);
            if (nextIndex >= current.turns.length && best > progress.bestRun) {
                saveProgress({ ...progress, bestRun: best });
            }
            return { ...current, index: nextIndex };
        });
    }, [progress, run, saveProgress]);

    const value = useMemo<QuizValue>(() => ({
        run,
        progress,
        storageMessage: saved.message,
        finished: run.index >= run.turns.length,
        start,
        startParty,
        spendHint,
        record,
        next,
    }), [next, progress, record, run, saved.message, spendHint, start, startParty]);

    return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

export function useQuiz(): QuizValue {
    const value = useContext(QuizContext);
    if (!value) throw new Error('useQuiz must be used inside QuizProvider');
    return value;
}
