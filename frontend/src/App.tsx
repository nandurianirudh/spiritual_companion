import { AboutScreen } from "./about/AboutScreen";
import { LibraryScreen } from "./library/LibraryScreen";
import { TextView } from "./library/TextView";
import { useRoute } from "./nav/route";
import { PracticeFlow } from "./practices/PracticeFlow";
import { ProfileScreen } from "./profile/ProfileScreen";
import { TodayScreen } from "./today/TodayScreen";
import { AppHeader } from "./ui/AppHeader";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { TabBar } from "./ui/TabBar";
import { TopNav } from "./ui/TopNav";

export function App() {
  const route = useRoute();
  return (
    <div className="app">
      <TopNav active={route.tab} />
      <AppHeader />
      <ErrorBoundary resetKey={window.location.hash}>
        {route.tab === "today" && ("practice" in route ? <PracticeFlow key={route.practice} id={route.practice} /> : <TodayScreen />)}
        {route.tab === "library" &&
          ("text" in route ? <TextView key={route.text} id={route.text} /> : <LibraryScreen key={route.step ?? ""} step={route.step} />)}
        {route.tab === "profile" && ("about" in route && route.about ? <AboutScreen /> : <ProfileScreen />)}
      </ErrorBoundary>
      <TabBar active={route.tab} />
    </div>
  );
}
