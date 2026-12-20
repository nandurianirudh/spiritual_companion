import { CREATOR, LINKEDIN } from "../about/content";
import type { Lang } from "../api/client";
import { href } from "../nav/route";
import { tx } from "./i18n";

type Page = "about" | "faq" | "terms";

/** "© 2026 <creator> · About · FAQ · Terms · LinkedIn" (contact via LinkedIn only, no email). */
export function Footer({ lang, hide }: { lang: Lang; hide?: Page }) {
  const tl = lang === "te" ? "te" : undefined;
  const links: [Page, string, string][] = [
    ["about", href.about, tx(lang, "ఈ యాప్ గురించి", "About")],
    ["faq", href.faq, tx(lang, "ప్రశ్నలు", "FAQ")],
    ["terms", href.terms, tx(lang, "నిబంధనలు", "Terms")],
  ];
  return (
    <footer className="site-foot" lang={tl}>
      <span>© 2026 {CREATOR[lang]}</span>
      <span>
        {links
          .filter(([id]) => id !== hide)
          .map(([id, to, label]) => (
            <span key={id}>
              <a className="link" href={to}>
                {label}
              </a>
              {" · "}
            </span>
          ))}
        <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
          {tx(lang, "లింక్డ్‌ఇన్", "LinkedIn")} ↗
        </a>
      </span>
    </footer>
  );
}
