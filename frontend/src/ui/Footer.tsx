import { CREATOR, LINKEDIN } from "../about/content";
import type { Lang } from "../api/client";
import { href } from "../nav/route";
import { tx } from "./i18n";

/** "© 2026 <creator> · About · LinkedIn" (user decision 2026-12-09: contact via LinkedIn only). */
export function Footer({ lang, about = true }: { lang: Lang; about?: boolean }) {
  const tl = lang === "te" ? "te" : undefined;
  return (
    <footer className="site-foot" lang={tl}>
      <span>© 2026 {CREATOR[lang]}</span>
      <span>
        {about && (
          <>
            <a className="link" href={href.about}>
              {tx(lang, "ఈ యాప్ గురించి", "About")}
            </a>
            {" · "}
          </>
        )}
        <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
          {tx(lang, "లింక్డ్‌ఇన్", "LinkedIn")} ↗
        </a>
      </span>
    </footer>
  );
}
