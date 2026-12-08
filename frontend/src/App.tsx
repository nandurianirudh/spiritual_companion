import { LibraryScreen } from "./library/LibraryScreen";
import { useRoute } from "./nav/route";
import { PracticeFlow } from "./practices/PracticeFlow";
import { ProfileScreen } from "./profile/ProfileScreen";
import { TodayScreen } from "./today/TodayScreen";
import { TabBar } from "./ui/TabBar";

export function App() {
  const route = useRoute();
  return (
    <div className="app">
      {route.tab === "today" && ("practice" in route ? <PracticeFlow key={route.practice} id={route.practice} /> : <TodayScreen />)}
      {route.tab === "library" && <LibraryScreen key={route.step ?? ""} step={route.step} />}
      {route.tab === "profile" && <ProfileScreen />}
      <TabBar active={route.tab} />
    </div>
  );
}
