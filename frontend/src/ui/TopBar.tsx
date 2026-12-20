import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { backLabel } from "./i18n";

export type Back = { to: string; where: "today" | "library" | "you" };

/**
 * Phones (user-approved 2026-12-20, pictures 28 and 29): one bar on every screen but Home and
 * About, which carry the large emblem and name themselves. The chariot and the name sit centred;
 * a back arrow sits on the left on any screen below Home, Library or You. The Short/Long switch,
 * when a screen asks for it, sits on the right (AppHeader places it there). Laptops use TopNav.
 */
export function TopBar({ back }: { back?: Back }) {
  const [{ lang }] = useProfile();
  const te = lang === "te";
  return (
    <header className="appbar">
      <span className="appbar-side">
        {back && (
          <a className="back" href={back.to} aria-label={backLabel(lang, back.where)}>
            ‹
          </a>
        )}
      </span>
      <a className="brand" href={href.today}>
        <img src="/emblem.webp" alt="" width="36" height="36" />
        <span lang={te ? "te" : undefined}>{te ? "సారథి" : "Saarathi"}</span>
      </a>
      <span className="appbar-side" />
    </header>
  );
}

/** The chariot and the name as one large header: Home and About (picture 32). */
export function Lockup({ title, size = "home" }: { title: string; size?: "home" | "page" }) {
  const [{ lang }] = useProfile();
  return (
    <span className={`lockup lockup-${size}`}>
      <img src="/emblem.webp" alt="" width="96" height="96" />
      <span lang={lang === "te" ? "te" : undefined}>{title}</span>
    </span>
  );
}
