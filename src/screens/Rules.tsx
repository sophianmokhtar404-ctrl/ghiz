import React from 'react';
import { COMPETITION } from '../competition/config';
import { ar, arNumber } from '../lib/format';

export function RulesScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">شروط المسابقة</h2>
        <p className="gh-section__sub">مسودة شروط للنسخة الأولى، وتحتاج مراجعة قانونية قبل الإعلان.</p>

        <ol className="gh-rules gh-rules--numbered">
            <li>المسابقة مجانية بالكامل. مفيش رسوم دخول ولا اشتراك مدفوع ولا أي مقابل للعب. أي مبلغ مدفوع للدخول يلغي المسابقة.</li>
            <li>الجوايز: {arNumber(COMPETITION.totalMonthly)} جنيه شهريًا، الأول {arNumber(COMPETITION.distribution[0])} والتاني {arNumber(COMPETITION.distribution[1])} والتالت {arNumber(COMPETITION.distribution[2])}، لمدة {ar(COMPETITION.months)} شهور بس من تاريخ البداية المعلن.</li>
            <li>كل يوم {ar(COMPETITION.dailyQuestions)} أسئلة، ومحاولة واحدة في اليوم لكل حساب. النقاط بتتجمع على مدار الشهر.</li>
            <li>لكل سؤال {ar(COMPETITION.questionSeconds)} ثانية ومحاولتين. الإجابة الصحيحة من أول محاولة بتاخد نقاط السؤال كاملة، ومن تاني محاولة نصها.</li>
            <li>التعادل بيتحل بالأسرع: مجموع زمن الإجابات هو الفيصل، والأقل وقت يفوز.</li>
            <li>الترتيب بيتصفّر أول كل شهر. جايزة الشهر بتتحدد بنقاط الشهر نفسه فقط.</li>
            <li>الفايز بيتحدد من ترتيب آخر يوم في الشهر، ويتواصل معاه على رقم الموبايل المسجل، ولازم يرد خلال مدة معلنة قبل ما الجايزة تنتقل للي بعده.</li>
            <li>الجايزة بتتمشي بتحويل أو محفظة إلكترونية بالاسم المسجل، ومحمد هو اللي بيدفعها من جيبه، ومفيش أي راعٍ طرف فيها.</li>
            <li>التسجيل باسم وموبايل صحيح. الحساب المكرر أو البيانات الوهمية أو محاولة التحايل على محاولة اليوم بتلغي الأهلية.</li>
            <li>بيانات المشاركين تُستخدم في المسابقة فقط، ومش بتتشارك مع أي طرف تاني.</li>
            <li>يحق للتنظيم استبعاد أي مشاركة مخالفة، مع إعلان السبب وإمكانية الاعتراض.</li>
        </ol>

        <div className="gh-notice">
            <p className="gh-notice__title">حالة المراجعة</p>
            <p className="gh-notice__body">الشروط دي مسودة عمل، وتاريخ البداية لسه مش نهائي. قبل الإعلان: مراجعة قانونية، تثبيت تاريخ البداية، وتوصيل سيرفر للترتيب بين كل اللاعبين.</p>
        </div>
    </div>;
}
