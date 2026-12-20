import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { Footer } from "../ui/Footer";
import { backLabel, tx } from "../ui/i18n";
import { Lockup } from "../ui/TopBar";
import { useTitle } from "../ui/useTitle";
import { ABOUT } from "./content";

/** About Saarathi: what it is, why it was made and how to use it (Profile → About, or the footer). */
export function AboutScreen() {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  const a = ABOUT[lang];
  // One title, the first section's "About Saarathi", shown with the emblem as the page's own
  // large header; no top bar here (user-approved 2026-12-20, picture 32, fix 12).
  const title = a.sections[0]?.heading ?? a.title;
  useTitle(title);
  return (
    <main className="screen flow about">
      <header className="brand-head">
        <a className="back" href={href.profile} aria-label={backLabel(lang, "you")}>
          ‹
        </a>
        <h1>
          <Lockup title={title} size="page" />
        </h1>
      </header>
      {a.sections.map((s, n) => (
        <section key={s.heading} className="about-section" lang={tl}>
          {n > 0 && <h2>{s.heading}</h2>}
          {s.paras?.map((p) => <p key={p}>{p}</p>)}
          {s.list && (
            <ul className="about-list">
              {s.list.map(([name, text]) => (
                <li key={name}>
                  <b>{name}:</b> {text}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p className="notice" lang={tl}>
        {a.review}
      </p>
      <p className="hint" lang={tl}>
        {a.privacy}{" "}
        <a className="link" href={href.terms}>
          {tx(lang, "నిబంధనలు, గోప్యత ›", "Terms and Privacy ›")}
        </a>
      </p>
      <p className="hint" lang={tl}>
        <a className="link" href={href.faq}>
          {a.madeBy}
        </a>
      </p>
      <Footer lang={lang} hide="about" />
    </main>
  );
}

/** Back to You and the page title: one header for FAQ and Terms. The emblem sits in the top bar. */
export function PageHead({ title, lang }: { title: string; lang: "te" | "en" }) {
  const tl = lang === "te" ? "te" : undefined;
  return (
    <header className="page-head">
      <a className="back" href={href.profile} aria-label={backLabel(lang, "you")}>
        ‹
      </a>
      <h1 className="flow-title" lang={tl}>
        {title}
      </h1>
    </header>
  );
}
