import { SettingsProvider } from './hooks/useSettings';
import { ProgressProvider } from './hooks/useProgress';
import { QuestionBankProvider, useQuestionBank } from './hooks/useQuestionBank';
import { useRoute, type Route } from './hooks/useRoute';
import { BottomNav } from './components/BottomNav';
import { InstallGuideProvider } from './hooks/useInstallGuide';
import { HomeScreen } from './screens/HomeScreen';
import { PracticeTestScreen } from './screens/PracticeTestScreen';
import { StudyScreen } from './screens/StudyScreen';
import { SessionScreen } from './screens/SessionScreen';
import { FlashcardsScreen } from './screens/FlashcardsScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { AboutScreen } from './screens/AboutScreen';

/** Screens where you're mid-session: hide the tab bar so the answer button has room. */
const FOCUS_SCREENS: Route['name'][] = ['test', 'session', 'flashcards'];

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'test':
      return <PracticeTestScreen />;
    case 'study':
      return <StudyScreen />;
    case 'session':
      return <SessionScreen key={`${route.mode}-${route.chapter}-${route.category}`} mode={route.mode} chapter={route.chapter} category={route.category} />;
    case 'flashcards':
      return <FlashcardsScreen key={route.chapter ?? 'all'} chapter={route.chapter} />;
    case 'progress':
      return <ProgressScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'about':
      return <AboutScreen />;
    default:
      return <HomeScreen />;
  }
}

function Shell() {
  const route = useRoute();
  const bank = useQuestionBank();
  const focus = FOCUS_SCREENS.includes(route.name);

  return (
    <InstallGuideProvider busy={focus || bank.status !== 'ready'}>
    <div className={`app${focus ? ' app--focus' : ''}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      {bank.status === 'loading' && <div className="loading" role="status">Loading questions…</div>}
      {bank.status === 'error' && (
        <div className="loading" role="alert">
          <p>Couldn’t load the questions. {bank.error}</p>
          <button type="button" className="btn btn--primary" onClick={() => location.reload()}>Try again</button>
        </div>
      )}
      {bank.status === 'ready' && (
        <>
          <Screen key={route.name} route={route} />
          {!focus && <BottomNav route={route} />}
        </>
      )}
    </div>
    </InstallGuideProvider>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <ProgressProvider>
        <QuestionBankProvider>
          <Shell />
        </QuestionBankProvider>
      </ProgressProvider>
    </SettingsProvider>
  );
}
