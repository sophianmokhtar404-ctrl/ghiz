import React from 'react';

// علامة التطبيق: دماغ مبسّط بخطوط قليلة، مقروء حتى على 32 بكسل.
// دهبي على شفاف، فبيشتغل على الكحلي وعلى الأبيض.
export function BrainMark({ className }: { className?: string }) {
    return <svg className={className} viewBox="0 0 512 512" role="presentation" aria-hidden="true" focusable="false">
        <g fill="currentColor">
            <circle cx="196" cy="196" r="58" />
            <circle cx="256" cy="170" r="64" />
            <circle cx="316" cy="196" r="58" />
            <rect x="150" y="196" width="212" height="150" rx="62" />
            <rect x="196" y="300" width="120" height="62" rx="30" />
        </g>
        <g fill="none" stroke="var(--gh-navy, #0b1030)" strokeWidth="22" strokeLinecap="round">
            <path d="M256 140v214" />
            <path d="M236 372v18" />
            <path d="M276 372v18" />
        </g>
    </svg>;
}
