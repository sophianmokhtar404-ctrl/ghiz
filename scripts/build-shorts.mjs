// يطبع جدول الشورتات: النص، والاختيارات التلاتة بعد حذف option_to_drop، والإجابة.
// التشغيل: node scripts/build-shorts.mjs
import { readFileSync } from 'node:fs';
const items = JSON.parse(readFileSync(new URL('../content/shorts.source.json', import.meta.url), 'utf8'));
console.log(`الشورتات: ${items.length}\n`);
for (const q of items) {
    const choices = q.choices.filter((_, i) => i !== q.option_to_drop);
    console.log(`${q.id} | ${q.prompt}`);
    console.log(`   1) ${choices[0]}   2) ${choices[1]}   3) ${choices[2]}`);
    console.log(`   الصح: ${q.choices[q.answer]}   (المتشال: ${q.choices[q.option_to_drop]})`);
}
