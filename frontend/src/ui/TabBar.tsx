import { href, type Tab } from "../nav/route";
import { useProfile } from "../profile/profile";
import { t } from "./i18n";

const TABS: { id: Tab; to: string; icon: string }[] = [
  { id: "today", to: href.today, icon: "M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" },
  { id: "library", to: href.library(), icon: "M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" },
  { id: "profile", to: href.profile, icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0" },
];

export function TabBar({ active }: { active: Tab }) {
  const [{ lang }] = useProfile();
  return (
    <nav className="tabbar" aria-label={t(lang, "mainMenu")}>
      {TABS.map((tab) => (
        <a key={tab.id} href={tab.to} aria-current={active === tab.id ? "page" : undefined}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d={tab.icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span lang={lang === "te" ? "te" : undefined}>{t(lang, tab.id === "profile" ? "you" : tab.id)}</span>
        </a>
      ))}
    </nav>
  );
}
