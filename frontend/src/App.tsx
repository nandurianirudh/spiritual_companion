import { lazy, Suspense } from "react";
import { AboutScreen } from "./about/AboutScreen";
import { TermsScreen } from "./about/TermsScreen";
import { LibraryScreen } from "./library/LibraryScreen";
import { TextView } from "./library/TextView";
import { useRoute } from "./nav/route";
import { PracticeFlow } from "./practices/PracticeFlow";
import { ProfileScreen } from "./profile/ProfileScreen";
import { TodayScreen } from "./today/TodayScreen";
import { AppHeader } from "./ui/AppHeader";
import { PhoneBrand } from "./ui/PhoneBrand";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { TabBar } from "./ui/TabBar";
import { TopNav } from "./ui/TopNav";
import { Loading } from "./ui/Loading";

// The FAQ carries the book's 52 questions in two scripts: loaded only when opened.
const FaqScreen = lazy(() => import("./about/FaqScreen").then((m) => ({ default: m.FaqScreen })));

export function App() {
  const route = useRoute();
  return (
    <div className="app">
      <TopNav active={route.tab} />
      {((route.tab === "library" && !("text" in route) && !route.step) || (route.tab === "profile" && !("page" in route && route.page))) && <PhoneBrand />}
      <AppHeader />
      <ErrorBoundary resetKey={window.location.hash}>
        {route.tab === "today" && ("practice" in route ? <PracticeFlow key={route.practice} id={route.practice} /> : <TodayScreen />)}
        {route.tab === "library" &&
          ("text" in route ? <TextView key={route.text} id={route.text} /> : <LibraryScreen key={route.step ?? ""} step={route.step} />)}
        {route.tab === "profile" &&
          ("page" in route && route.page === "about" ? (
            <AboutScreen />
          ) : "page" in route && route.page === "faq" ? (
            <Suspense
              fallback={
                <main className="screen">
                  <Loading lang="en" lines={4} />
                </main>
              }
            >
              <FaqScreen />
            </Suspense>
          ) : "page" in route && route.page === "terms" ? (
            <TermsScreen />
          ) : (
            <ProfileScreen />
          ))}
      </ErrorBoundary>
      <TabBar active={route.tab} />
    </div>
  );
}
