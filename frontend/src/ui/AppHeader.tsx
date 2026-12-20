import { useEffect } from "react";
import { useBundled, useOffline } from "../api/offline";
import { SCALES, useReaderPrefs } from "../pooja/readerPrefs";
import { type Profile, useProfile } from "../profile/profile";
import { t } from "./i18n";
import { useLengthPillShown } from "./lengthPill";

function prefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function effectiveTheme(p: Profile): "light" | "dark" {
  return p.theme === "system" ? (prefersDark() ? "dark" : "light") : p.theme;
}

/**
 * Applies theme, script and the recitation text size to the page, and shows only what matters on this
 * screen: the Short/Long pill where a screen asks for it (`useLengthPill`), and
 * an "Offline" badge while texts come from the copy saved on this device. Theme
 * and script are chosen in You > Settings; the tab bar does the navigation.
 */
export function AppHeader() {
  const [profile, save] = useProfile();
  const set = (patch: Partial<Profile>) => save({ ...profile, ...patch });
  const { lang } = profile;
  const offline = useOffline();
  const bundled = useBundled();
  const showLength = useLengthPillShown();
  const [{ size }] = useReaderPrefs();

  useEffect(() => {
    document.documentElement.style.setProperty("--verse-scale", String(SCALES[size] ?? 1));
  }, [size]);

  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === "system") delete root.dataset.theme;
    else root.dataset.theme = profile.theme;
    root.lang = lang === "te" ? "te" : "en";
  }, [profile.theme, lang]);

  if (!showLength && !offline) return null;
  return (
    <header className="topbar">
      {showLength && (
        <div className="pills">
          <div className="pill" role="group" aria-label={t(lang, "recitationLength")}>
            <button type="button" aria-pressed={profile.length === "short"} onClick={() => set({ length: "short" })}>
              {t(lang, "short")}
            </button>
            <button type="button" aria-pressed={profile.length === "long"} onClick={() => set({ length: "long" })}>
              {t(lang, "long")}
            </button>
          </div>
        </div>
      )}
      {offline && (
        <p className="offline-strip" role="status" lang={lang === "te" ? "te" : undefined}>
          <span className="offline-badge">{t(lang, "offline")}</span> {t(lang, bundled ? "offlineBundled" : "offlineHint")}
        </p>
      )}
    </header>
  );
}
