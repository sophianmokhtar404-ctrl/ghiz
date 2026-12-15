import React from 'react';

// علامة التطبيق: دماغ خطّي بسيط، مقروء حتى على 32 بكسل.
// دهبي على شفاف، فبيشتغل على الكحلي وعلى الأبيض.
export function BrainMark({ className }: { className?: string }) {
    return <svg className={className} viewBox="0 0 512 512" role="presentation" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="42" strokeLinecap="round" strokeLinejoin="round">
            <path d="M256 116c-27 0-50 13-62 32-30 5-52 30-52 60 0 12 4 23 11 32-10 11-16 25-16 40 0 33 27 60 60 60 5 26 27 46 54 46 14 0 27-6 36-15" />
            <path d="M256 116c27 0 50 13 62 32 30 5 52 30 52 60 0 12-4 23-11 32 10 11 16 25 16 40 0 33-27 60-60 60-5 26-27 46-54 46-14 0-27-6-36-15" />
            <path d="M256 146v242" />
            <path d="M204 300c18 8 32 2 40-10" />
            <path d="M308 300c-18 8-32 2-40-10" />
        </g>
    </svg>;
}
