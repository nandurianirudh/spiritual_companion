import { TERMS, TERMS_VERSION } from "../content/terms";
import { useProfile } from "../profile/profile";
import { Footer } from "../ui/Footer";
import { tx } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { PageHead } from "./AboutScreen";
import { LINKEDIN } from "./content";

/** Terms and Privacy (user-approved v2, 2026-12-20). Contact: LinkedIn only. */
export function TermsScreen() {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  const d = TERMS[lang];
  useTitle(d.title);
  return (
    <main className="screen flow about">
      <PageHead title={d.title} lang={lang} />
      <p className="hint" lang={tl}>
        {TERMS_VERSION[lang]}
      </p>
      <p className="notice" lang={tl}>
        {d.short}
      </p>
      {d.blocks.map((b) => (
        <section key={b.heading} className="about-section" lang={tl}>
          <h2>{b.heading}</h2>
          {b.paras?.map((p) => <p key={p}>{p}</p>)}
          {b.list && (
            <ul className="about-list">
              {b.list.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
          {b.heading.startsWith("5.") && (
            <p>
              <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                {tx(lang, "లింక్డ్‌ఇన్‌లో సందేశం పంపండి", "Message me on LinkedIn")} ↗
              </a>
            </p>
          )}
        </section>
      ))}
      <Footer lang={lang} hide="terms" />
    </main>
  );
}
