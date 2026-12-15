import { MAX_ATTEMPTS_PER_QUESTION, MODES, STARTING_HINTS } from '../config';
import type { ModeId } from '../config';
import { QUESTIONS } from '../data/questions';
import type { CategoryId, Difficulty, Question } from '../types';
import type { Room } from './room';

export type Turn = { questionId: string; playerId: string };

export type RunResult = {
    turnIndex: number;
    questionId: string;
    playerId: string;
    solved: boolean;
    usedHint: boolean;
    attemptsUsed: number;
};

export type Run = {
    room: Room;
    modeId: ModeId;
    categoryId: CategoryId | 'mixed';
    difficulty: Difficulty | 'all';
    turns: Turn[];
    index: number;
    points: Record<string, number>;
    solved: Record<string, number>;
    hintsLeft: Record<string, number>;
    results: RunResult[];
};

export function shuffle<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const a = copy[i];
        copy[i] = copy[j];
        copy[j] = a;
    }
    return copy;
}

export function questionById(id: string): Question | undefined {
    return QUESTIONS.find((question) => question.id === id);
}

export function poolFor(modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all'): Question[] {
    let pool = QUESTIONS.filter((question) => categoryId === 'mixed' || question.category === categoryId);
    if (modeId === 'iq' && categoryId === 'mixed') {
        const iq = pool.filter((question) => question.category === 'puzzles');
        if (iq.length > 0) pool = iq;
    }
    if (difficulty !== 'all') {
        const narrowed = pool.filter((question) => question.difficulty === difficulty);
        if (narrowed.length > 0) pool = narrowed;
    }
    return pool;
}

export function availableCount(modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all'): number {
    const mode = MODES.find((item) => item.id === modeId);
    const pool = poolFor(modeId, categoryId, difficulty);
    return Math.min(pool.length, mode ? mode.target : pool.length);
}

export function buildRun(room: Room, modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all', seen: string[] = []): Run {
    const mode = MODES.find((item) => item.id === modeId) ?? MODES[0];
    const pool = poolFor(modeId, categoryId, difficulty);
    // منع التكرار المبالغ فيه: الأسئلة اللي اتلعبت قبل كده بتتأجل لآخر الطابور.
    const fresh = shuffle(pool.filter((question) => !seen.includes(question.id)));
    const repeated = shuffle(pool.filter((question) => seen.includes(question.id)));
    const questions = [...fresh, ...repeated].slice(0, Math.min(mode.target, pool.length));

    // نفس الأسئلة لكل اللاعبين، بالتبادل: سؤال ١ للاعب ١ ثم ٢ ثم ٣، ثم سؤال ٢، وهكذا.
    const turns: Turn[] = [];
    for (const question of questions) {
        for (const player of room.players) turns.push({ questionId: question.id, playerId: player.id });
    }

    const points: Record<string, number> = {};
    const solved: Record<string, number> = {};
    const hintsLeft: Record<string, number> = {};
    for (const player of room.players) {
        points[player.id] = 0;
        solved[player.id] = 0;
        hintsLeft[player.id] = STARTING_HINTS;
    }

    return { room, modeId, categoryId, difficulty, turns, index: 0, points, solved, hintsLeft, results: [] };
}

export function currentTurn(run: Run): Turn | undefined {
    return run.turns[run.index];
}

export function questionsInRun(run: Run): number {
    return run.room.players.length > 0 ? Math.ceil(run.turns.length / run.room.players.length) : 0;
}

export const ATTEMPTS_PER_QUESTION = MAX_ATTEMPTS_PER_QUESTION;
