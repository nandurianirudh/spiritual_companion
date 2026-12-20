import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { Footer } from "../ui/Footer";
import { t, tx } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { ABOUT } from "./content";

/** About Saarathi: what it is, why it was made and how to use it (Profile → About, or the footer). */
export function AboutScreen() {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  const a = ABOUT[lang];
  useTitle(a.title);
  return (
    <main className="screen flow about">
      <PageHead title={a.title} lang={lang} />
      {a.sections.map((s) => (
        <section key={s.heading} className="about-section" lang={tl}>
          <h2>{s.heading}</h2>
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

/** Back to You, the emblem and the page title: one header for About, FAQ and Terms. */
export function PageHead({ title, lang }: { title: string; lang: "te" | "en" }) {
  const tl = lang === "te" ? "te" : undefined;
  return (
    <header className="page-head">
      <a className="back" href={href.profile} aria-label={`${t(lang, "back")}: ${t(lang, "you")}`}>
        ‹
      </a>
      <img className="page-emblem" src="/emblem.webp" alt={tx(lang, "సారథి: అర్జునునికి రథసారథిగా శ్రీకృష్ణుడు", "Saarathi: Sri Krishna as Arjuna's charioteer")} width="120" height="120" />
      <h1 className="flow-title" lang={tl}>
        {title}
      </h1>
    </header>
  );
}
