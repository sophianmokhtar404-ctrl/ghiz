import React from 'react';

// زخرفة إسلامية خفيفة: صوامع وقباب ونجمة ثمانية. للزينة فقط، مخفية عن قارئ الشاشة.
export function Ornament({ className }: { className?: string }) {
    return <svg className={className} viewBox="0 0 360 96" role="presentation" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
            <path d="M0 96h360" opacity="0.35" />
            <path d="M18 96V74a16 16 0 0 1 32 0v22" opacity="0.6" />
            <path d="M34 58v-8" opacity="0.6" />
            <path d="M64 96V44h6v52" opacity="0.5" />
            <path d="M64 44a3 3 0 0 1 6 0" opacity="0.5" />
            <path d="M96 96V70a22 22 0 0 1 44 0v26" opacity="0.6" />
            <path d="M118 48v-9" opacity="0.6" />
            <path d="M158 96V64a12 12 0 0 1 24 0v32" opacity="0.5" />
            <path d="M198 96V40h6v56" opacity="0.45" />
            <path d="M198 40a3 3 0 0 1 6 0" opacity="0.45" />
            <path d="M230 96V72a18 18 0 0 1 36 0v24" opacity="0.55" />
            <path d="M248 54v-8" opacity="0.55" />
            <path d="M288 96V68a14 14 0 0 1 28 0v28" opacity="0.5" />
            <path d="M336 96V52h6v44" opacity="0.45" />
            <path d="M336 52a3 3 0 0 1 6 0" opacity="0.45" />
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.5">
            <rect x="12" y="10" width="14" height="14" transform="rotate(45 19 17)" />
            <rect x="12" y="10" width="14" height="14" />
            <rect x="330" y="10" width="14" height="14" transform="rotate(45 337 17)" />
            <rect x="330" y="10" width="14" height="14" />
        </g>
    </svg>;
}
