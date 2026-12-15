import React from 'react';

// علامة التطبيق: دماغ بسيط بخطوط قليلة، مقروء حتى على 32 بكسل.
// دهبي على شفاف، فبيشتغل على الكحلي وعلى الأبيض.
export function BrainMark({ className }: { className?: string }) {
    return <svg className={className} viewBox="0 0 512 512" role="presentation" aria-hidden="true" focusable="false">
        <path
            d="M256 116c-27 0-51 12-64 32-29 1-52 24-52 53 0 10 3 19 8 27-12 9-19 24-19 40 0 30 25 54 56 54 7 27 34 47 65 47h12c31 0 58-20 65-47 31 0 56-24 56-54 0-16-7-31-19-40 5-8 8-17 8-27 0-29-23-52-52-53-13-20-37-32-64-32z"
            fill="currentColor"
        />
        <g fill="none" stroke="var(--gh-navy, #0b1030)" strokeWidth="26" strokeLinecap="round">
            <path d="M256 132v296" />
            <path d="M204 190c22 8 34 26 34 48" />
            <path d="M308 190c-22 8-34 26-34 48" />
            <path d="M198 306c22 0 36-10 42-26" />
            <path d="M314 306c-22 0-36-10-42-26" />
        </g>
    </svg>;
}
