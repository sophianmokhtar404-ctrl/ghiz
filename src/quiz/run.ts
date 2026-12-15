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

// سلّم الصعوبة الخمسة بالترتيب التصاعدي.
export const DIFFICULTY_ORDER: Difficulty[] = ['سهل', 'متوسط', 'فوق المتوسط', 'صعب', 'صعب جدًا'];

export function difficultyRank(level: Difficulty): number {
    const index = DIFFICULTY_ORDER.indexOf(level);
    return index < 0 ? 0 : index + 1;
}

export function poolFor(modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all'): Question[] {
    let pool = QUESTIONS.filter((question) => categoryId === 'mixed' || question.category === categoryId);
    if (modeId === 'iq' && categoryId === 'mixed') {
        const iq = pool.filter((question) => question.category === 'puzzles');
        if (iq.length > 0) pool = iq;
    }
    if (difficulty !== 'all') {
        // المستوى المختار، وبعده المستويات الأعلى لو الأسئلة مش كفاية.
        const rank = difficultyRank(difficulty);
        pool = pool.filter((question) => difficultyRank(question.difficulty) >= rank);
    }
    return pool;
}

// عدد الأسئلة اللي في المخزون فعلًا، من غير سقف الوضع (محتاجه وضع «مع بعض»).
export function poolSize(modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all'): number {
    return poolFor(modeId, categoryId, difficulty).length;
}

export function availableCount(modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all'): number {
    const mode = MODES.find((item) => item.id === modeId);
    const pool = poolFor(modeId, categoryId, difficulty);
    return Math.min(pool.length, mode ? mode.target : pool.length);
}

export function buildRun(room: Room, modeId: ModeId, categoryId: CategoryId | 'mixed' = 'mixed', difficulty: Difficulty | 'all' = 'all', seen: string[] = []): Run {
    const mode = MODES.find((item) => item.id === modeId) ?? MODES[0];
    const pool = poolFor(modeId, categoryId, difficulty);
    // «مع بعض»: سؤالين لكل لاعب على الأقل (8 لاعبين = 16 سؤال)، ولو الأسئلة أقل نقلّل ونقولها في الشاشة.
    const wanted = room.mode === 'local' ? Math.max(mode.target, room.players.length * 2) : mode.target;
    const target = Math.min(wanted, pool.length);
    // منع التكرار المبالغ فيه: الأسئلة اللي اتلعبت قبل كده بتتأجل لآخر الطابور.
    const freshFirst = (list: Question[]): Question[] => [
        ...shuffle(list.filter((question) => !seen.includes(question.id))),
        ...shuffle(list.filter((question) => seen.includes(question.id))),
    ];

    let questions: Question[];
    if (difficulty === 'all') {
        // «متدرّج»: نصيب متساوي من الخمس مستويات، والترتيب تصاعدي إجباري،
        // وأول سؤالين دائمًا سهلين عشان اللاعب ميمشيش من أول 10 ثواني.
        const buckets = DIFFICULTY_ORDER.map((level) => freshFirst(pool.filter((question) => question.difficulty === level)));
        const quotas = DIFFICULTY_ORDER.map(() => Math.floor(target / DIFFICULTY_ORDER.length));
        let remainder = target - quotas.reduce((sum, value) => sum + value, 0);
        for (let i = 0; i < quotas.length && remainder > 0; i += 1) {
            quotas[i] += 1;
            remainder -= 1;
        }
        const picked: Question[] = [];
        const leftovers: Question[] = [];
        buckets.forEach((bucket, index) => {
            const take = Math.min(quotas[index], bucket.length);
            picked.push(...bucket.slice(0, take));
            leftovers.push(...bucket.slice(take));
        });
        if (picked.length < target) {
            // مستوى معيّن مفيهوش أسئلة كفاية: نكمّل من الباقي.
            picked.push(...shuffle(leftovers).slice(0, target - picked.length));
        }
        questions = picked.sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty));
        // أول سؤالين من قسمين مختلفين لو الإمكان: سؤالين لهجة ورا بعض تجربة أضعف.
        if (questions.length > 1 && questions[1].category === questions[0].category) {
            const rank = difficultyRank(questions[1].difficulty);
            const swapIndex = questions.findIndex((question, index) => index > 1
                && question.category !== questions[0].category
                && difficultyRank(question.difficulty) === rank);
            if (swapIndex > 1) {
                const second = questions[1];
                questions[1] = questions[swapIndex];
                questions[swapIndex] = second;
            }
        }
    } else {
        questions = freshFirst(pool).slice(0, target);
    }

    // نفس الأسئلة لكل اللاعبين، بالتبادل: سؤال 1 للاعب 1 ثم 2 ثم 3، ثم سؤال 2، وهكذا.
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
