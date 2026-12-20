import { href, type Tab } from "../nav/route";
import { useProfile } from "../profile/profile";
import { t } from "./i18n";

const LINKS: { id: Tab; to: string }[] = [
  { id: "today", to: href.today },
  { id: "library", to: href.library() },
  { id: "profile", to: href.profile },
];

/**
 * Laptop top bar (option A, user-approved 2026-12-19; chariot emblem 2026-12-20): the emblem and name on the left
 * (not on Home and About, which show them large),
 * Home / Library / You on the right. Shown from 900 px; phones keep the bottom tab bar.
 */
export function TopNav({ active, brand = true }: { active: Tab; brand?: boolean }) {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  return (
    <header className="topnav">
      {brand ? (
        <a className="brand" href={href.today}>
          <img src="/emblem.webp" alt="" width="40" height="40" />
          <span lang={tl}>{lang === "te" ? "సారథి" : "Saarathi"}</span>
        </a>
      ) : (
        <span />
      )}
      <nav aria-label={t(lang, "mainMenu")}>
        {LINKS.map((l) => (
          <a key={l.id} href={l.to} aria-current={active === l.id ? "page" : undefined} lang={tl}>
            {t(lang, l.id === "profile" ? "you" : l.id)}
          </a>
        ))}
      </nav>
    </header>
  );
}
