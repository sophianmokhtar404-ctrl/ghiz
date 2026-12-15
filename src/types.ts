export type CategoryId = 'sport' | 'cinema' | 'puzzles' | 'proverbs' | 'trivia' | 'dialect' | 'religion';

// سلّم الصعوبة الخمسة (قرار محمد، 15 ديسمبر 2026).
export type Difficulty = 'سهل' | 'متوسط' | 'فوق المتوسط' | 'صعب' | 'صعب جدًا';

// حالة المراجعة التحريرية: لا يُنشر سؤال قبل أن يصل إلى «منشور».
export type ReviewState = 'مسودة' | 'قيد المراجعة' | 'منشور';

export type QuestionSource = {
    name: string;
    detail: string;
};

export type Question = {
    id: string;
    category: CategoryId;
    prompt: string;
    choices: string[];
    answerHash: string;
    hint: string;
    explanation: string;
    source: QuestionSource;
    difficulty: Difficulty;
    review: ReviewState;
    // صياغة قصيرة للمشاركة (شورت 12 ثانية): سؤال + إجابة.
    short?: string;
    // اختياري: سؤال من راعي. فاضي في النسخة الأولى.
    sponsor?: { name: string; note?: string };
};

export type Category = {
    id: CategoryId;
    name: string;
    target: number;
    description: string;
};

export type Progress = {
    answered: number;
    solved: number;
    bestRun: number;
    points: number;
    seen: string[];
};
