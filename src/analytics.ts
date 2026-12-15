// تحليلات جوجل (GA4): قياس الزيارات وأحداث اللعب.
// الحساب: «جهبز»، الخاصية: «جهبز — الموقع»، مصدر البيانات: «جهبز ويب».

export const GA_MEASUREMENT_ID = 'G-X94SP9MQJ5';
export const CHANNEL_URL = 'https://www.youtube.com/@Yawmiat_eg';

type Params = Record<string, string | number | boolean | undefined>;

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
        dataLayer?: unknown[];
    }
}

// يبعت حدث لـGA4، ولو التحليلات مش محمّلة (حجب، أوفلاين) التطبيق يكمل عادي.
export function track(event: string, params: Params = {}): void {
    try {
        if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
        window.gtag('event', event, params);
    } catch {
        // التحليلات ما تكسرش التطبيق
    }
}

// يضيف UTM للينك خارجي عشان نعرف الزيارة جاية منين.
export function withUtm(url: string, source: string, medium = 'share', campaign = 'ghiz'): string {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}utm_source=${encodeURIComponent(source)}&utm_medium=${encodeURIComponent(medium)}&utm_campaign=${encodeURIComponent(campaign)}`;
}

// لينك القناة من داخل التطبيق.
export function channelLink(): string {
    return withUtm(CHANNEL_URL, 'ghiz', 'app', 'channel');
}

// لينك التطبيق للمشاركة، بنفس أصل الصفحة اللي التطبيق شغال عليها.
export function appShareLink(source = 'share'): string {
    const base = typeof window === 'undefined' || !window.location
        ? 'https://sophianmokhtar404-ctrl.github.io/ghiz/'
        : `${window.location.origin}${window.location.pathname}`;
    return withUtm(base, source, 'share', 'ghiz');
}
