import { lazy, Suspense } from "react";
import { AboutScreen } from "./about/AboutScreen";
import { TermsScreen } from "./about/TermsScreen";
import { LibraryScreen } from "./library/LibraryScreen";
import { TextView } from "./library/TextView";
import { href, type Route, useRoute } from "./nav/route";
import { PracticeFlow } from "./practices/PracticeFlow";
import { ProfileScreen } from "./profile/ProfileScreen";
import { TodayScreen } from "./today/TodayScreen";
import { AppHeader } from "./ui/AppHeader";
import { type Back, TopBar } from "./ui/TopBar";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { TabBar } from "./ui/TabBar";
import { TopNav } from "./ui/TopNav";
import { Loading } from "./ui/Loading";

// The FAQ carries the book's 52 questions in two scripts: loaded only when opened.
const FaqScreen = lazy(() => import("./about/FaqScreen").then((m) => ({ default: m.FaqScreen })));

/**
 * What frames a screen (user-approved 2026-12-20, pictures 28, 29 and 32): Home and About carry
 * the large chariot and name, so they get no top bar (and the laptop strip drops its brand there);
 * every other screen gets the top bar, with a back arrow below Home, Library and You. Inside a
 * practice and while reading a Library item, the bottom tabs step aside.
 */
function frame(route: Route): { brandPage: boolean; back?: Back; focus: boolean } {
  const isAbout = route.tab === "profile" && "page" in route && route.page === "about";
  if (route.tab === "today") return "practice" in route ? { brandPage: false, back: { to: href.today, where: "today" }, focus: true } : { brandPage: true, focus: false };
  if (route.tab === "library") {
    const item = "text" in route || !!route.step;
    return { brandPage: false, back: item ? { to: href.library(), where: "library" } : undefined, focus: item };
  }
  if (isAbout) return { brandPage: true, focus: false };
  return { brandPage: false, back: "page" in route && route.page ? { to: href.profile, where: "you" } : undefined, focus: false };
}

export function App() {
  const route = useRoute();
  const { brandPage, back, focus } = frame(route);
  return (
    <div className={focus ? "app focus" : "app"}>
      <TopNav active={route.tab} brand={!brandPage} />
      {!brandPage && <TopBar back={back} />}
      <AppHeader />
      <ErrorBoundary resetKey={window.location.hash}>
        {route.tab === "today" && ("practice" in route ? <PracticeFlow key={route.practice} id={route.practice} /> : <TodayScreen />)}
        {route.tab === "library" &&
          ("text" in route ? <TextView key={`${route.text}/${route.verse ?? ""}`} id={route.text} verse={route.verse} /> : <LibraryScreen key={route.step ?? ""} step={route.step} />)}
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
      {!focus && <TabBar active={route.tab} />}
    </div>
  );
}
