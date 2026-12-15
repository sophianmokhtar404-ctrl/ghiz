// طبقة المكافآت داخل اللعبة.
// القاعدة الحاكمة: إعلان المكافأة لا يمنح نقدًا ولا يتحول إلى رصيد قابل للسحب.
// المسموح نوعان فقط: محاولة إضافية، أو تلميح.
// أي محاولة لتمرير قيمة نقدية إلى هذه الطبقة تفشل بخطأ واضح.

export type RewardKind = 'attempt' | 'hint';

export type RewardGrant = {
    id: string;
    sponsor: string;
    label: string;
    kind: RewardKind;
    amount: number;
};

export type Wallet = {
    attempts: number;
    hints: number;
};

export const EMPTY_WALLET: Wallet = { attempts: 0, hints: 0 };

const ALLOWED_KINDS: RewardKind[] = ['attempt', 'hint'];

// حارس الطبقة: يرفض أي شكل من أشكال التحويل النقدي.
export function assertNoCashValue(grant: Record<string, unknown>): void {
    const forbidden = ['cash', 'cashValue', 'money', 'balance', 'withdrawable', 'price', 'amountEgp'];
    for (const key of forbidden) {
        if (key in grant && grant[key] !== 0 && grant[key] !== null && grant[key] !== undefined) {
            throw new Error('مكافآت اللعبة لا تُحوَّل إلى رصيد نقدي. المسموح: محاولات أو تلميحات فقط.');
        }
    }
    const kind = grant.kind;
    if (typeof kind !== 'string' || !ALLOWED_KINDS.includes(kind as RewardKind)) {
        throw new Error('نوع المكافأة غير مسموح. المسموح: محاولة أو تلميح.');
    }
    const amount = grant.amount;
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
        throw new Error('قيمة المكافأة يجب أن تكون عددًا صحيحًا أكبر من صفر.');
    }
}

export function applyGrant(wallet: Wallet, grant: RewardGrant): Wallet {
    assertNoCashValue(grant as unknown as Record<string, unknown>);
    if (grant.kind === 'attempt') return { ...wallet, attempts: wallet.attempts + grant.amount };
    return { ...wallet, hints: wallet.hints + grant.amount };
}

// مكافأة تجريبية تُمنح بعد إتمام الجولة في النسخة الأولى (محاكاة، لا راعٍ حقيقي).
export const DEMO_RUN_REWARD: RewardGrant = {
    id: 'demo-run-reward',
    sponsor: 'راعٍ تجريبي (محاكاة)',
    label: 'إتمام الجولة',
    kind: 'hint',
    amount: 2,
};
