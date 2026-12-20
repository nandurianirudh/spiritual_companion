import { href, type Tab } from "../nav/route";
import { useProfile } from "../profile/profile";
import { t } from "./i18n";

const LINKS: { id: Tab; to: string }[] = [
  { id: "today", to: href.today },
  { id: "library", to: href.library() },
  { id: "profile", to: href.profile },
];

/**
 * Laptop top bar (option A, user-approved 2026-12-19): the wheel mark and name on the left,
 * Today / Library / You on the right. Shown from 900 px; phones keep the bottom tab bar.
 */
export function TopNav({ active }: { active: Tab }) {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  return (
    <header className="topnav">
      <a className="brand" href={href.today}>
        <img src="/logo-mark.svg" alt="" width="28" height="28" />
        <span lang={tl}>{lang === "te" ? "సారథి" : "Saarathi"}</span>
      </a>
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
