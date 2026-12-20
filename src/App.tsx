import React from 'react';
import { APP_NAME, APP_VERSION_LABEL } from './config';
import { QUESTIONS } from './data/questions';
import { ar } from './lib/format';
import { QuizProvider } from './quiz/QuizProvider';
import { AchievementsScreen } from './screens/Achievements';
import { CategoriesScreen } from './screens/Categories';
import { HomeScreen } from './screens/Home';
import { DailyScreen } from './screens/Daily';
import { AccountScreen } from './screens/Account';
import { RoomScreen } from './screens/Room';
import { HowScreen } from './screens/How';
import { SandboxScreen } from './screens/Sandbox';
import { LeadersScreen } from './screens/Leaders';
import { PartyScreen } from './screens/Party';
import { PlayScreen } from './screens/Play';
import { PrizesScreen } from './screens/Prizes';
import { QuestionScreen } from './screens/Question';
import { RulesScreen } from './screens/Rules';
import { StatusScreen } from './screens/Status';
import { StoreScreen } from './screens/Store';
import { Texture } from './components/Icons';
import { AppShell, Closing } from './ui/shell';
import { NavTabs, RouterProvider, useRouter } from './ui/router';

const NAV = [
    { to: '/', label: 'الرئيسية' },
    { to: '/daily', label: 'مسابقة اليوم' },
    { to: '/room', label: 'غرفة الأصحاب' },
    { to: '/play', label: 'المسابقة' },
    { to: '/party', label: 'مع بعض' },
    { to: '/achievements', label: 'إنجازاتي' },
    { to: '/leaders', label: 'المتصدرون' },
    // «الجوائز» و«المتجر» مخفيين من القائمة دلوقتي (قرار 17 ديسمبر 2026):
    // شاشة الجوائز عرض توضيحي، والمتجر فيه أسعار، والاتنين بيتناقضوا مع «اللعب مجاني».
];

const SCREENS: Record<string, () => React.ReactElement> = {
    '/': HomeScreen,
    '/daily': DailyScreen,
    '/room': RoomScreen,
    '/how': HowScreen,
    '/sandbox': SandboxScreen,
    '/account': AccountScreen,
    '/categories': CategoriesScreen,
    '/play': PlayScreen,
    '/party': PartyScreen,
    '/question': QuestionScreen,
    '/achievements': AchievementsScreen,
    '/leaders': LeadersScreen,
    '/prizes': PrizesScreen,
    '/rules': RulesScreen,
    '/status': StatusScreen,
    '/store': StoreScreen,
};

function CurrentScreen() {
    const { path } = useRouter();
    const Screen = SCREENS[path] ?? HomeScreen;
    return <Screen />;
}

function hashPath(): string {
    const hash = typeof window === 'undefined' ? '' : window.location.hash.replace(/^#/, '');
    return hash.startsWith('/') ? hash : '/';
}

export function App({ initialPath }: { initialPath?: string }) {
    const start = initialPath ?? hashPath();
    return <QuizProvider>
        <RouterProvider initial={start}>
            <AppShell>
                <div className="gh-shell">
                    <Texture />
                    <NavTabs items={NAV} label="شاشات التطبيق" />
                    <CurrentScreen />
                </div>
                <Closing>
                    {APP_NAME}، {APP_VERSION_LABEL}. المشاركة مجانية تمامًا ومفيش أي دفع من اللاعب. جايزة الشهر بيدفعها محمد من جيبه حسب شروط المسابقة. عدد الأسئلة المعروضة {ar(QUESTIONS.length)} سؤالًا، كلها مراجَعة ومنشورة.
                </Closing>
            </AppShell>
        </RouterProvider>
    </QuizProvider>;
}
