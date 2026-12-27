import React, { useState } from 'react';
import { AppLink as Link } from '../ui/router';
import { APP_NAME, APP_TAGLINE, MODES } from '../config';
import { AnswerFlow } from '../components/AnswerFlow';
import { AdSlot, HAS_SPONSOR, SponsorCard } from '../components/AdSlot';
import { ModeIcon } from '../components/Icons';
import { Ornament } from '../components/Ornament';
import { COMPETITION } from '../competition/config';
import { daysLeftInMonth } from '../competition/daily';
import { phaseFor, daysUntil, OPENING_NIGHT, CASH_START } from '../competition/phase';
import { todayKey } from '../data/daily';
import { BrainMark } from '../components/BrainMark';
import { visibleCategories } from '../data/categories';
import { questionOfTheDay, todayLabel } from '../data/daily';
import { QUESTIONS } from '../data/questions';
import { ar, arNumber } from '../lib/format';
import { appShareLink, channelLink, track } from '../analytics';
import { availableCount } from '../quiz/run';
import { useQuiz } from '../quiz/QuizProvider';

// صياغة عدد الأيام بالعربي: يوم واحد / يومين / N أيام.
function daysWord(n: number): string {
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومين';
    return `${ar(n)} أيام`;
}

export function HomeScreen() {
    const { start, progress } = useQuiz();
    const daily = questionOfTheDay();
    const [dailyAnswered, setDailyAnswered] = useState(false);
    const available = QUESTIONS.length;
    const today = todayKey();
    const phase = phaseFor(today);

    return <div className="gh-home">
        <header className="gh-hero">
            <Ornament className="gh-hero__ornament" />
            <BrainMark className="gh-hero__mark" />
            <h1 className="gh-logo">{APP_NAME}</h1>
            <p className="gh-hero__tagline">{APP_TAGLINE}</p>
            <p className="gh-hero__stats">
                <span>أسئلة متاحة: {ar(available)}</span>
                <span>نقاطك: {arNumber(progress.points)}</span>
            </p>
        </header>

        <Link className="gh-card gh-card--prize" to="/daily">
            <span className="gh-card__title">مسابقة الشهر: {arNumber(COMPETITION.totalMonthly)} جنيه</span>
            <span className="gh-card__blurb">
                {phase === 'cash'
                    ? `الأول ${arNumber(COMPETITION.distribution[0])} · التاني ${arNumber(COMPETITION.distribution[1])} · التالت ${arNumber(COMPETITION.distribution[2])} · ${ar(COMPETITION.months)} شهور بس`
                    : `الأول ${arNumber(COMPETITION.distribution[0])} · التاني ${arNumber(COMPETITION.distribution[1])} · التالت ${arNumber(COMPETITION.distribution[2])} كل شهر · الكاش بيبدأ ١ يناير ٢٠٢٧`}
            </span>
            <span className="gh-card__count">
                {phase === 'before' && `${ar(COMPETITION.dailyQuestions)} أسئلة كل يوم · ليلة الافتتاح بعد ${daysWord(daysUntil(OPENING_NIGHT, today))} (٣١/١٢ — نقاط من غير جوائز) · والكاش بيبدأ بعدها بـ${daysWord(daysUntil(CASH_START, today))}`}
                {phase === 'opening' && `${ar(COMPETITION.dailyQuestions)} أسئلة كل يوم · الليلة افتتاحية بالنقط من غير جوائز · الكاش بيبدأ بكره ١ يناير`}
                {phase === 'cash' && `${ar(COMPETITION.dailyQuestions)} أسئلة كل يوم · باقي ${daysWord(daysLeftInMonth())} في الشهر`}
                {phase === 'after' && `${ar(COMPETITION.dailyQuestions)} أسئلة كل يوم · جولات الكاش خلصت`}
            </span>
        </Link>

        <p className="gh-free">اللعب مجاني بالكامل، ومفيش رسوم دخول ولا مشاركة مدفوعة.</p>
        <a className="gh-announce" href="./announce.html">إعلان الإطلاق — كل التفاصيل</a>

        <section className="gh-modes" aria-label="أوضاع اللعب">
            {MODES.map((mode, index) => {
                const ready = availableCount(mode.id);
                return <Link
                key={mode.id}
                className="gh-card gh-card--mode"
                to="/question"
                onClick={() => start(mode.id)}
            >
                <span className="gh-card__badge">{ar(index + 1)}</span>
                <span className="gh-card__icon" aria-hidden="true"><ModeIcon variant={mode.icon} /></span>
                <span className="gh-card__title">{mode.title}</span>
                <span className="gh-card__blurb">{mode.blurb}</span>
                <span className="gh-card__count">{ready > 0 ? `المتاح الآن: ${ar(ready)} سؤالًا` : 'الأسئلة قيد التجهيز'}</span>
            </Link>; })}
        </section>

        <AdSlot id="home_banner" />

        <Link className="gh-card gh-card--party" to="/party">
            <span className="gh-card__title">مع بعض على نفس الجهاز</span>
            <span className="gh-card__blurb">2 إلى 8 لاعبين، نفس الأسئلة، دور ورا دور، ونتيجة في الآخر.</span>
        </Link>

        <section className="gh-section">
            <h2 className="gh-section__title">سؤال اليوم</h2>
            <p className="gh-section__sub">{todayLabel()}، محاولة واحدة</p>
            <AnswerFlow
                key={daily.id}
                question={daily}
                attempts={1}
                hintsLeft={0}
                seconds={0}
                compact
                onResolved={() => setDailyAnswered(true)}
                footer={<p className="gh-note">سؤال اليوم يتغير كل يوم بتوقيت القاهرة. الإجابة لا تتكرر.</p>}
            />
            {!dailyAnswered && <p className="gh-note">جاوب صح في المحاولة الأولى وخد 10 نقاط.</p>}
        </section>

        {HAS_SPONSOR && <section className="gh-section">
            <h2 className="gh-section__title">الرعاة</h2>
            <SponsorCard />
        </section>}

        <section className="gh-section">
            <h2 className="gh-section__title">قناتنا</h2>
            <p className="gh-section__sub">يوميات مصر على يوتيوب.</p>
            <div className="gh-actions">
                <a
                    className="gh-btn gh-btn--ghost"
                    href={channelLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('channel_click', { placement: 'home', channel: 'youtube' })}
                >قناتنا على يوتيوب</a>
                <button
                    type="button"
                    className="gh-btn gh-btn--ghost"
                    onClick={() => {
                        const url = appShareLink('home');
                        track('share_click', { placement: 'home' });
                        try {
                            if (navigator.share) void navigator.share({ title: APP_NAME, text: APP_TAGLINE, url });
                            else if (navigator.clipboard) void navigator.clipboard.writeText(url);
                        } catch {
                            // المشاركة مش متاحة، مفيش مشكلة
                        }
                    }}
                >شارك التطبيق</button>
            </div>
        </section>

        <section className="gh-section">
            <h2 className="gh-section__title">الأقسام</h2>
            <div className="gh-cats">
                {visibleCategories().map((category) => {
                    const have = QUESTIONS.filter((question) => question.category === category.id).length;
                    const percent = Math.round((have / category.target) * 100);
                    return <div key={category.id} className="gh-cat">
                        <span className="gh-cat__name">{category.name}</span>
                        <span className="gh-cat__count">{ar(have)} من {ar(category.target)}</span>
                        <span className="gh-progress" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
                    </div>;
                })}
            </div>
            <Link className="gh-btn gh-btn--gold" to="/categories">كل الأقسام</Link>
        </section>

        <p className="gh-note gh-note--status">
            بنك الأسئلة: {ar(available)} سؤالًا في سبعة أقسام، كلها مراجَعة ومنشورة.
        </p>
        <Link className="gh-btn gh-btn--ghost" to="/how">إزاي بتشتغل اللعبة؟</Link>
        <Link className="gh-btn gh-btn--ghost" to="/rules">شروط المسابقة</Link>
    </div>;
}
