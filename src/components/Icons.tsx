import React from 'react';

// أيقونات SVG بدل الإيموجي: الإيموجي مش مضمون يظهر على كل جهاز/خط.
type IconProps = { className?: string };

export function ModeIcon({ variant }: { variant: string }) {
    if (variant === 'cards') {
        return <svg viewBox="0 0 28 28" width="22" height="22" role="presentation" aria-hidden="true" focusable="false">
            <rect x="3" y="3" width="13" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <rect x="12" y="12" width="13" height="13" rx="4" fill="currentColor" opacity="0.35" />
        </svg>;
    }
    if (variant === 'star') {
        return <svg viewBox="0 0 28 28" width="22" height="22" role="presentation" aria-hidden="true" focusable="false">
            <circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M14 7l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L6.8 12.3l5-.7z" fill="currentColor" opacity="0.85" />
        </svg>;
    }
    return <svg viewBox="0 0 28 28" width="22" height="22" role="presentation" aria-hidden="true" focusable="false">
        <rect x="4" y="4" width="8" height="8" rx="2.5" fill="currentColor" opacity="0.9" />
        <rect x="16" y="4" width="8" height="8" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <rect x="4" y="16" width="8" height="8" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <rect x="16" y="16" width="8" height="8" rx="2.5" fill="currentColor" opacity="0.5" />
    </svg>;
}

export function TrophyIcon({ variant }: { variant: string }) {
    const common = { viewBox: '0 0 32 32', width: 30, height: 30, role: 'presentation' as const, 'aria-hidden': true, focusable: 'false' as const };
    if (variant === 'cup') {
        return <svg {...common}>
            <path d="M9 5h14v7a7 7 0 0 1-14 0z" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M9 7H5.5v2A4.5 4.5 0 0 0 10 13.5M23 7h3.5v2A4.5 4.5 0 0 1 22 13.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 19v5M11.5 27h9l-1.5-3h-6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>;
    }
    if (variant === 'medal') {
        return <svg {...common}>
            <circle cx="16" cy="19" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 15.5l1.6 3.2 3.4.5-2.5 2.4.6 3.4-3.1-1.7-3.1 1.7.6-3.4-2.5-2.4 3.4-.5z" fill="currentColor" opacity="0.85" />
            <path d="M11 4l3.5 8M21 4l-3.5 8" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>;
    }
    if (variant === 'shield') {
        return <svg {...common}>
            <path d="M16 4l10 3.5v8c0 6-4.3 10.4-10 12.5C10.3 25.9 6 21.5 6 15.5v-8z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M12 15.5l3 3 5.5-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>;
    }
    if (variant === 'ribbon') {
        return <svg {...common}>
            <circle cx="16" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 18l-2 10 7-3.5 7 3.5-2-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>;
    }
    return <svg {...common}>
        <path d="M16 4l3.6 7.6 8.4 1-6.1 5.9 1.5 8.3-7.4-4-7.4 4 1.5-8.3L4 12.6l8.4-1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>;
}

export function CrownIcon({ className }: IconProps) {
    return <svg className={className} viewBox="0 0 24 20" width="18" height="15" role="presentation" aria-hidden="true" focusable="false">
        <path d="M2 6l4 4 6-7 6 7 4-4-2 11H4z" fill="currentColor" opacity="0.9" />
    </svg>;
}

// خلفية زخرفية: نجمة ثمانية متكررة، شفافة وخفيفة.
export function Texture() {
    return <svg className="gh-texture" aria-hidden="true" role="presentation" focusable="false" width="100%" height="100%">
        <defs>
            <pattern id="gh-star-pattern" width="44" height="44" patternUnits="userSpaceOnUse">
                <g fill="none" stroke="#f3c14b" strokeWidth="1">
                    <rect x="12" y="12" width="20" height="20" />
                    <rect x="12" y="12" width="20" height="20" transform="rotate(45 22 22)" />
                </g>
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gh-star-pattern)" />
    </svg>;
}
