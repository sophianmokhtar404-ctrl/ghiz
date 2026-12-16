import React from 'react';
import { AppLink as Link } from '../ui/router';
import { COMPETITION } from '../competition/config';
import { ar, arNumber } from '../lib/format';

const PRIZE_SENTENCE = 'الجائزة يقدمها محمد طنطاوي، مالك التطبيق، من ماله الخاص. اللعب مجاني بالكامل، ومفيش أي مبلغ بيتدفع للدخول أو للمشاركة.';

export function HowScreen() {
    return <div className="gh-screen">
        <h2 className="gh-section__title">إزاي بتشتغل اللعبة</h2>
        <p className="gh-section__sub">كل حاجة في المسابقة في صفحة واحدة، من غير كلام كتير.</p>

        <div className="gh-notice">
            <p className="gh-notice__title">الجايزة</p>
            <p className="gh-notice__body">{PRIZE_SENTENCE}</p>
        </div>

        <section className="gh-section">
            <h3 className="gh-section__title">إيه هي مسابقة جهبز</h3>
            <p className="gh-section__sub">
                مسابقة أسئلة عربية شهرية. كل يوم بتجاوب {ar(COMPETITION.dailyQuestions)} أسئلة، ونقاطك بتتجمع على مدار الشهر،
                وفي آخر الشهر أعلى {ar(3)} لاعبين بياخدوا الجايزة: الأول {arNumber(COMPETITION.distribution[0])} جنيه،
                والتاني {arNumber(COMPETITION.distribution[1])}، والتالت {arNumber(COMPETITION.distribution[2])}.
            </p>
            <p className="gh-note">
                ليلة 31 ديسمبر 2026 افتتاح بالنقط والترتيب بس، من غير أي كاش. المسابقة بفلوس من 1 يناير لـ31 مارس 2027،
                و{ar(COMPETITION.months)} شهور بس.
            </p>
        </section>

        <section className="gh-section">
            <h3 className="gh-section__title">الأسئلة اليومية</h3>
            <ul className="gh-rules">
                <li>{ar(COMPETITION.dailyQuestions)} أسئلة كل يوم، ومحاولة واحدة في اليوم لكل حساب.</li>
                <li>قبل ما تبدأ تختار المجال: 5 أسئلة من مجالك + 5 من مجالات تانية عشوائي، عشان محدش يحتكر الجايزة بمجال واحد.</li>
                <li>وقت السؤال بيتحدد من صعوبته: 10 ثواني للسهل والمتوسط، و15 ثانية لفوق المتوسط والصعب والصعب جدًا. لو الوقت خلص السؤال بيتحسب غلط وبينتقل للي بعده تلقائيًا.</li>
                <li>الأسئلة بتبدأ أسهل وبعدين تصعّب، وكل اللاعبين بياخدوا نفس أسئلة اليوم.</li>
            </ul>
        </section>

        <section className="gh-section">
            <h3 className="gh-section__title">النقط والترتيب</h3>
            <ul className="gh-rules">
                <li>النقط بتتجمع على مدار الشهر، والترتيب بيتصفّر أول كل شهر.</li>
                <li>التعادل بيتحل بالأسرع: مجموع وقت إجاباتك هو الفيصل، والأقل وقت يفوز.</li>
                <li>الترتيب بيتقرأ من سيرفر المسابقة، مش من الجهاز، فكل اللاعبين في نفس الجدول.</li>
                <li>الفايز بيتحدد من ترتيب آخر يوم في الشهر، ومحمد بيتواصل معاه على رقمه المسجل.</li>
            </ul>
        </section>

        <section className="gh-section">
            <h3 className="gh-section__title">غرف الأصحاب</h3>
            <p className="gh-section__sub">
                تقدر تعمل غرفة وتدعو أصحابك: لحد {ar(8)} لاعبين، ونفس أسئلة اليوم. كل واحد بيلعب محاولته اليومية العادية في وقته،
                وترتيب الغرفة بيتجمع لوحده جنب الترتيب العام، وفي زرار «شارك نتيجتك» بيطلع صورة جاهزة تبعتها على واتساب.
            </p>
            <p className="gh-note">
                الغرفة مش مسابقة منفصلة ومش بتضاعف النقط: نقاطك بتتسجل مرة واحدة في الترتيب الشهري، والجايزة بتتحدد من الترتيب الشهري بس.
            </p>
            <Link className="gh-btn gh-btn--ghost" to="/room">غرفة الأصحاب</Link>
        </section>

        <section className="gh-section">
            <h3 className="gh-section__title">حسابك وبياناتك</h3>
            <ul className="gh-rules">
                <li>التسجيل باسم وموبايل، والسيرفر بيرجع لك معرّف. من غير حساب مفيش ترتيب ولا جايزة.</li>
                <li>رقمك مش بيظهر لحد، والترتيب بيظهر الاسم والنقاط بس.</li>
                <li>الحساب المكرر أو البيانات الوهمية أو محاولة التحايل على محاولة اليوم بتلغي الأهلية.</li>
            </ul>
        </section>

        <div className="gh-actions">
            <Link className="gh-btn gh-btn--gold" to="/daily">ابدأ مسابقة اليوم</Link>
            <Link className="gh-btn gh-btn--ghost" to="/rules">الشروط كاملة</Link>
        </div>
    </div>;
}
