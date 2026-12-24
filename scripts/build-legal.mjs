// يبني صفحات الشروط وطريقة اللعب الثابتة (HTML بدون JavaScript) وملف الشروط Markdown
// من مصدر واحد: content/terms.json و content/how.json.
// التشغيل: node scripts/build-legal.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const terms = JSON.parse(readFileSync(resolve(root, 'content/terms.json'), 'utf8'));
const how = JSON.parse(readFileSync(resolve(root, 'content/how.json'), 'utf8'));

const esc = (text) => String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const CSS = `
:root {
    --night: #0b1030;
    --night-2: #1b1350;
    --gold: #f3c14b;
    --gold-deep: #c9922a;
    --teal: #35c6b8;
    --cream: #f8f2e2;
    --cream-2: rgba(248, 242, 226, 0.74);
    --line: rgba(243, 193, 75, 0.24);
    --surface: rgba(255, 255, 255, 0.06);
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
    margin: 0;
    min-height: 100%;
    padding: 0 14px 40px;
    color: var(--cream);
    font-family: "Segoe UI", "Tahoma", "Noto Naskh Arabic", "Arial", sans-serif;
    line-height: 1.9;
    background:
        radial-gradient(130% 70% at 50% -10%, rgba(72, 45, 140, 0.92) 0%, rgba(24, 18, 68, 0.96) 48%, var(--night) 100%) fixed,
        var(--night);
}
.page { max-width: 760px; margin: 0 auto; }
.top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding: 18px 0 10px;
    border-bottom: 1px solid var(--line);
}
.brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--gold);
    font-weight: 700;
    font-size: 19px;
    text-decoration: none;
}
.brand img { width: 30px; height: 30px; display: block; }
.top nav { display: flex; gap: 14px; flex-wrap: wrap; }
.top nav a { color: var(--cream-2); text-decoration: none; font-size: 15px; }
.top nav a[aria-current="page"] { color: var(--gold); font-weight: 700; }
h1 {
    margin: 26px 0 6px;
    font-size: 28px;
    line-height: 1.4;
    color: var(--gold);
}
.meta { margin: 0 0 14px; font-size: 14px; color: var(--cream-2); }
.intro { margin: 0 0 20px; font-size: 17px; color: var(--cream); }
.prize {
    margin: 0 0 26px;
    padding: 16px 18px;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--surface);
}
.prize strong { display: block; margin-bottom: 6px; color: var(--gold); font-size: 15px; }
.prize p { margin: 0; font-size: 16px; }
ol.clauses { list-style: none; margin: 0; padding: 0; counter-reset: clause; }
ol.clauses > li {
    counter-increment: clause;
    margin: 0 0 18px;
    padding: 14px 16px 14px 16px;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--surface);
}
ol.clauses > li > h2 {
    margin: 0 0 8px;
    font-size: 18px;
    color: var(--gold);
    display: flex;
    gap: 8px;
    align-items: baseline;
}
ol.clauses > li > h2::before {
    content: counter(clause) ".";
    color: var(--teal);
    font-weight: 700;
    font-size: 16px;
}
ol.clauses ul { margin: 0; padding-inline-start: 20px; }
ol.clauses ul li { margin: 0 0 8px; font-size: 16px; }
ol.clauses ul li:last-child { margin-bottom: 0; }
footer {
    margin-top: 30px;
    padding-top: 18px;
    border-top: 1px solid var(--line);
    font-size: 15px;
    color: var(--cream-2);
}
footer p { margin: 0 0 12px; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; margin: 4px 0 16px; }
.btn {
    display: inline-block;
    padding: 11px 18px;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
}
.btn--gold { background: var(--gold); color: #23180a; }
.btn--ghost { border: 1px solid var(--line); color: var(--cream); }
@media (max-width: 480px) {
    h1 { font-size: 23px; }
    body { padding: 0 12px 32px; line-height: 1.85; }
    ol.clauses > li { padding: 12px 14px; }
    ol.clauses ul li { font-size: 15px; }
}
`;

function page({ title, description, current, body }) {
    return `<!doctype html>
<html lang="ar" dir="rtl">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${esc(title)}</title>
        <meta name="description" content="${esc(description)}" />
        <meta name="theme-color" content="#0b1030" />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="جهبز" />
        <meta property="og:title" content="${esc(title)}" />
        <meta property="og:description" content="${esc(description)}" />
        <meta property="og:locale" content="ar_EG" />
        <link rel="icon" href="./icon.svg" />
        <link rel="apple-touch-icon" href="./icon.svg" />
        <style>${CSS}</style>
    </head>
    <body>
        <div class="page">
            <div class="top">
                <a class="brand" href="./"><img src="./icon-transparent.svg" alt="" />جهبز</a>
                <nav>
                    <a href="./how.html"${current === 'how' ? ' aria-current="page"' : ''}>طريقة اللعب</a>
                    <a href="./rules.html"${current === 'rules' ? ' aria-current="page"' : ''}>الشروط</a>
                    <a href="./announce.html">إعلان الإطلاق</a>
                </nav>
            </div>
${body}
        </div>
    </body>
</html>
`;
}

function renderBody(doc, current) {
    const other = current === 'rules'
        ? '<a class="btn btn--ghost" href="./how.html">طريقة اللعب</a>'
        : '<a class="btn btn--ghost" href="./rules.html">الشروط كاملة</a>';
    const clauses = doc.sections.map((section) => `            <li>
                <h2>${esc(section.title)}</h2>
                <ul>
${section.items.map((item) => `                    <li>${esc(item)}</li>`).join('\n')}
                </ul>
            </li>`).join('\n');

    return `            <h1>${esc(doc.title)}</h1>
            <p class="meta">آخر تحديث: ${esc(doc.updatedLabel)}</p>
            <p class="intro">${esc(doc.intro)}</p>

            <div class="prize">
                <strong>الجايزة</strong>
                <p>${esc(doc.prizeSentence)}</p>
            </div>

            <ol class="clauses">
${clauses}
            </ol>

            <footer>
                <p>${esc(doc.prizeSentence)}</p>
                <div class="actions">
                    <a class="btn btn--gold" href="./#/daily">ابدأ مسابقة اليوم</a>
                    ${other}
                </div>
                <p>جهبز، مسابقة أسئلة عربية. المسابقة مش برعاية يوتيوب ولا جوجل ولا تابعة لهم.</p>
            </footer>`;
}

function renderMarkdown(doc) {
    const lines = [`# ${doc.title}`, '', `آخر تحديث: ${doc.updatedLabel}`, '', doc.intro, '', `> ${doc.prizeSentence}`, ''];
    doc.sections.forEach((section, index) => {
        lines.push(`## ${index + 1}. ${section.title}`, '');
        section.items.forEach((item) => lines.push(`- ${item}`));
        lines.push('');
    });
    lines.push('---', '', 'الجايزة يقدمها مالك التطبيق من ماله الخاص. مفيش رسوم دخول ولا مشاركة مدفوعة.', '');
    return lines.join('\n');
}

mkdirSync(resolve(root, 'standalone/public'), { recursive: true });

writeFileSync(resolve(root, 'standalone/public/rules.html'), page({
    title: `${terms.title} | جهبز`,
    description: `${terms.prizeSentence} جوائز المسابقة اليومية في يناير وفبراير 2027.`,
    current: 'rules',
    body: renderBody(terms, 'rules'),
}));

writeFileSync(resolve(root, 'standalone/public/how.html'), page({
    title: `${how.title} | جهبز`,
    description: `${how.prizeSentence} جوائز المسابقة اليومية في يناير وفبراير 2027.`,
    current: 'how',
    body: renderBody(how, 'how'),
}));

writeFileSync(resolve(root, 'docs/شروط-المسابقة.md'), renderMarkdown(terms));

console.log('rules.html + how.html + docs/شروط-المسابقة.md اتولّدوا من content/terms.json و content/how.json');
