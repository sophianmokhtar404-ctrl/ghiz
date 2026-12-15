// تفعيل التثبيت والعمل أوفلاين لما التطبيق يشتغل على دومين مستقل.
// جوه إطار المعاينة المحمي بيتجاهل نفسه بهدوء بدل ما يرمي خطأ.

const MANIFEST_PATH = new URL('manifest.webmanifest', document.baseURI).toString();
const SERVICE_WORKER_PATH = new URL('sw.js', document.baseURI).toString();

export function setupPwa(): void {
    try {
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        if (window.top !== window.self) return;
        if (window.location.protocol !== 'https:') return;

        if (!document.querySelector('link[rel="manifest"]')) {
            const link = document.createElement('link');
            link.rel = 'manifest';
            link.href = MANIFEST_PATH;
            document.head.appendChild(link);
        }

        if (!document.querySelector('meta[name="theme-color"]')) {
            const theme = document.createElement('meta');
            theme.name = 'theme-color';
            theme.content = '#0b1030';
            document.head.appendChild(theme);
        }

        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register(SERVICE_WORKER_PATH).catch(() => {
                // مش مسموح في السياق الحالي، بنكمل بدون أوفلاين.
            });
        }
    } catch {
        // إطار محمي أو متصفح قديم: بنكمل بدون PWA.
    }
}
