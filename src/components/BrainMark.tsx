import React from 'react';

// علامة التطبيق: دماغ بفصّين وتلافيف، بنفس مسار أيقونة التطبيق (icon.svg).
// اللون بيجي من currentColor والتلافيف شفافة، فبتشتغل على أي خلفية.
export function BrainMark({ className }: { className?: string }) {
    return <svg className={className} viewBox="0 0 512 512" role="presentation" aria-hidden="true" focusable="false">
        <defs>
            <mask id="ghiz-brain-folds">
                <rect width="512" height="512" fill="#ffffff" />
                <g fill="none" stroke="#000000" strokeWidth="15" strokeLinecap="round">
                    <path d="M256 154v196" />
                    <path d="M240 178c-18 8-30 22-34 40" />
                    <path d="M240 234c-24 6-40 22-44 42" />
                    <path d="M240 292c-18 6-30 18-34 32" />
                    <path d="M272 200c20 10 32 26 34 44" />
                    <path d="M272 268c24 8 38 24 40 44" />
                </g>
            </mask>
        </defs>
        <g fill="currentColor" mask="url(#ghiz-brain-folds)">
            <path d="M250 148c-50 0-88 40-88 86 0 20 7 38 18 52-4 14 0 28 12 34 8 18 28 28 48 22 6 8 16 12 26 10V148h-16z" />
            <path d="M262 148v204c10 2 20-2 26-10 20 6 40-4 48-22 12-6 16-20 12-34 11-14 18-32 18-52 0-46-38-86-88-86h-16z" />
        </g>
    </svg>;
}
