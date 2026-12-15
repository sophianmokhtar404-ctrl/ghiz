import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { track } from '../analytics';

type RouterValue = { path: string; navigate: (to: string) => void };

const RouterContext = createContext<RouterValue>({ path: '/', navigate: () => undefined });

// تنقل داخلي بحالة React، بدون تغيير عنوان الصفحة.
// السبب: نسخة المعاينة بتشتغل جوه إطار محمي وعنوانها بيستخدم الـhash لتصريح المحتوى.
export function RouterProvider({ children, initial = '/' }: { children: React.ReactNode; initial?: string }) {
    const [path, setPath] = useState(initial);
    const navigate = useCallback((to: string) => {
        setPath(to);
        track('page_view', { page_path: to });
        try {
            window.scrollTo({ top: 0 });
        } catch {
            // مفيش تمرير في بعض السياقات
        }
    }, []);
    const value = useMemo(() => ({ path, navigate }), [path, navigate]);
    return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
    return useContext(RouterContext);
}

type LinkProps = {
    to: string;
    className?: string;
    children: React.ReactNode;
    onClick?: () => void;
    'aria-label'?: string;
};

export function AppLink({ to, className, children, onClick, ...rest }: LinkProps) {
    const { navigate } = useRouter();
    return <a
        href={`#${to}`}
        className={className}
        aria-label={rest['aria-label']}
        onClick={(event) => {
            event.preventDefault();
            if (onClick) onClick();
            navigate(to);
        }}
    >{children}</a>;
}

export function NavTabs({ items, label }: { items: { to: string; label: string }[]; label: string }) {
    const { path, navigate } = useRouter();
    return <nav className="gh-nav" aria-label={label}>
        {items.map((item) => <a
            key={item.to}
            href={`#${item.to}`}
            aria-current={path === item.to ? 'page' : undefined}
            onClick={(event) => { event.preventDefault(); navigate(item.to); }}
        >{item.label}</a>)}
    </nav>;
}
