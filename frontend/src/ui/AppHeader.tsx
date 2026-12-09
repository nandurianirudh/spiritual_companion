import { useEffect } from "react";
import { useOffline } from "../api/offline";
import { href } from "../nav/route";
import { type Profile, useProfile } from "../profile/profile";
import { t } from "./i18n";

function prefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function effectiveTheme(p: Profile): "light" | "dark" {
  return p.theme === "system" ? (prefersDark() ? "dark" : "light") : p.theme;
}

/**
 * The header on every screen: ⌂ (to Today, which keeps a flow's place) and
 * three pills saved in Profile: light/dark, తె/En, Short/Long. An "Offline" badge
 * shows while texts come from the copy saved on this device.
 */
export function AppHeader() {
  const [profile, save] = useProfile();
  const set = (patch: Partial<Profile>) => save({ ...profile, ...patch });
  const theme = effectiveTheme(profile);
  const { lang } = profile;
  const offline = useOffline();

  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === "system") delete root.dataset.theme;
    else root.dataset.theme = profile.theme;
    root.lang = lang === "te" ? "te" : "en";
  }, [profile.theme, lang]);

  return (
    <header className="topbar">
      <a className="home" href={href.today} aria-label={t(lang, "home")}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M4 11 12 4l8 7M6 9.5V20h4.5v-5h3v5H18V9.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
      {offline && (
        <span className="offline-badge" role="status" title={t(lang, "offlineHint")}>
          {t(lang, "offline")}
          <span className="sr-only">: {t(lang, "offlineHint")}</span>
        </span>
      )}
      <div className="pills">
        <div className="pill" role="group" aria-label="Theme">
          <button type="button" aria-pressed={theme === "light"} aria-label={t(lang, "light")} onClick={() => set({ theme: "light" })}>
            ☀
          </button>
          <button type="button" aria-pressed={theme === "dark"} aria-label={t(lang, "dark")} onClick={() => set({ theme: "dark" })}>
            ☾
          </button>
        </div>
        <div className="pill" role="group" aria-label="Script">
          <button type="button" aria-pressed={lang === "te"} lang="te" onClick={() => set({ lang: "te" })}>
            తె
          </button>
          <button type="button" aria-pressed={lang === "en"} onClick={() => set({ lang: "en" })}>
            En
          </button>
        </div>
        <div className="pill" role="group" aria-label="Recitation length">
          <button type="button" aria-pressed={profile.length === "short"} onClick={() => set({ length: "short" })}>
            {t(lang, "short")}
          </button>
          <button type="button" aria-pressed={profile.length === "long"} onClick={() => set({ length: "long" })}>
            {t(lang, "long")}
          </button>
        </div>
      </div>
    </header>
  );
}
