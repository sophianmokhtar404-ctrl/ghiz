import React from 'react';
import { Closing, FileCard, NavLink, Route, Routes } from '@instinct/files';
import { APP_NAME, APP_VERSION_LABEL } from './config';
import { QuizProvider } from './quiz/QuizProvider';
import { AchievementsScreen } from './screens/Achievements';
import { CategoriesScreen } from './screens/Categories';
import { HomeScreen } from './screens/Home';
import { LeadersScreen } from './screens/Leaders';
import { PartyScreen } from './screens/Party';
import { PlayScreen } from './screens/Play';
import { PrizesScreen } from './screens/Prizes';
import { QuestionScreen } from './screens/Question';
import { RulesScreen } from './screens/Rules';
import { StatusScreen } from './screens/Status';

const NAV: { to: string; label: string; end?: boolean }[] = [
    { to: '/', label: 'الرئيسية', end: true },
    { to: '/categories', label: 'الأقسام' },
    { to: '/play', label: 'المسابقة' },
    { to: '/achievements', label: 'إنجازاتي' },
    { to: '/party', label: 'مع بعض' },
    { to: '/leaders', label: 'المتصدرون' },
    { to: '/prizes', label: 'الجوائز' },
];

export function App() {
    return <QuizProvider>
        <FileCard lang="ar" dir="rtl">
            <div className="gh-shell">
                <nav className="gh-nav" aria-label="شاشات التطبيق">
                    {NAV.map((item) => <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>)}
                </nav>
                <Routes>
                    <Route path="/" element={<HomeScreen />} />
                    <Route path="/categories" element={<CategoriesScreen />} />
                    <Route path="/play" element={<PlayScreen />} />
                    <Route path="/question" element={<QuestionScreen />} />
                    <Route path="/achievements" element={<AchievementsScreen />} />
                    <Route path="/party" element={<PartyScreen />} />
                    <Route path="/leaders" element={<LeadersScreen />} />
                    <Route path="/prizes" element={<PrizesScreen />} />
                    <Route path="/rules" element={<RulesScreen />} />
                    <Route path="/status" element={<StatusScreen />} />
                </Routes>
            </div>
            <Closing>
                {APP_NAME}، {APP_VERSION_LABEL}. لا جوائز فعلية ولا مدفوعات. الأسئلة المعروضة عينة ١٣ سؤالًا وكلها مسودات لم تُنشر بعد.
            </Closing>
        </FileCard>
    </QuizProvider>;
}
