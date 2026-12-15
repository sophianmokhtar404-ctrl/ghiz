# تثبيت التطبيق (PWA)

الملفات هنا جاهزة، لكنها **غير موصولة** بالنسخة اللي شغالة دلوقتي، لأن معاينة الويب بتشتغل جوه إطار محمي مش بيسجل service worker ومش بيسمح بالتثبيت على الشاشة الرئيسية.

لتفعيلها على استضافة مستقلة (دومين خاص أو استضافة ثابتة):

1. انسخ `manifest.webmanifest` و`icon.svg` و`sw.js` لجذر الموقع بعد البناء.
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
