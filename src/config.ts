// إعدادات النسخة الأولى من «جهبز».
// الاسم النهائي: جهبز (قرار محمد، 15 ديسمبر 2026). الاسم القديم في المواصفة: «دماغي».

export const APP_NAME = 'جهبز';
export const APP_TAGLINE = 'اختبر دماغك في المعلومات والجوائز والذكاء';
export const APP_VERSION_LABEL = 'نسخة أولى قيد البناء';

// هدف بنك الأسئلة كما في المواصفة.
export const BANK_TARGET = 800;
export const BANK_ASSIGNED_TOTAL = 800; // مجموع الأقسام الستة بعد قرار التوزيع (15 ديسمبر 2026)
export const BANK_UNASSIGNED = BANK_TARGET - BANK_ASSIGNED_TOTAL; // 0: مفيش أسئلة بلا قسم

// قواعد الجولة: القيم الرقمية في quiz/scoring.ts عشان تختبر في Node.
export { MAX_ATTEMPTS_PER_QUESTION, POINTS_PER_ATTEMPT_SAVED, POINTS_PER_CORRECT, STARTING_HINTS } from './quiz/scoring';
export const SESSION_MAX_QUESTIONS = 60;
export const QUESTION_SECONDS = 30;

export type ModeId = 'quick' | 'prize' | 'iq';

export type Mode = {
    id: ModeId;
    title: string;
    blurb: string;
    target: number;
    icon: string;
};

// أوضاع اللعب الثلاثة من المرجع البصري.
export const MODES: Mode[] = [
    { id: 'quick', title: 'اختبر معلوماتك', blurb: 'اختبار سريع من 5 أسئلة متنوعة', target: 5, icon: 'cards' },
    { id: 'prize', title: 'تحدى الجوائز', blurb: 'تحدي مكوّن من 60 سؤالًا على مراحل', target: 60, icon: 'star' },
    { id: 'iq', title: 'اختبر ذكاءك', blurb: '10 أسئلة من قسم الذكاء والألغاز', target: 10, icon: 'grid' },
];
