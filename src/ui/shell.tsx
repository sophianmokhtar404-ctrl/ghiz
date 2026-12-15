import React from 'react';

// بدائل محلية لمكوّنات المكتبة، عشان المشروع يتبني باستضافة مجانية من غير أي حزمة خاصة.
export function AppShell({ children }: { children: React.ReactNode }) {
    return <div className="gh-page" lang="ar" dir="rtl">{children}</div>;
}

export function Closing({ children }: { children: React.ReactNode }) {
    return <p className="gh-closing">{children}</p>;
}
