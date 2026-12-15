# تثبيت التطبيق (PWA)

الملفات دي **موصولة** في الكود: `src/pwa.ts` بيضيف المانيفست و`theme-color` وبيسجل `sw.js`، لكنه بيتجاهل نفسه جوه إطار المعاينة المحمي (شرط `window.top === window.self` و HTTPS). على دومين مستقل الربط بيشتغل تلقائيًا.

لتفعيلها على استضافة مستقلة (دومين خاص أو استضافة ثابتة):

1. الملفات `manifest.webmanifest` و`icon.svg` و`sw.js` موجودة في جذر المشروع، فلازم تتحط في جذر الموقع بعد البناء.
2. أضف في `index.html`:
   ```html
   <link rel="manifest" href="/manifest.webmanifest" />
   <meta name="theme-color" content="#0b1030" />
   ```
3. سجّل الـ service worker بحماية، عشان مايفشلش جوه إطارات محمية:
   ```html
   <script>
     if ('serviceWorker' in navigator && window.top === window.self) {
       navigator.serviceWorker.register('/sw.js').catch(function () {});
     }
   </script>
   ```
4. لازم HTTPS. بعد كده هيظهر خيار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».

الأيقونة الحالية SVG. بعض المتاجر وأنظمة التثبيت بتطلب PNG بمقاس ١٩٢ و٥١٢ بكسل، فتولّدهم من الـ SVG قبل النشر.
