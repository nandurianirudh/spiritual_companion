import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { Footer } from "../ui/Footer";
import { t } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { ABOUT } from "./content";

/** About Saarathi, why it was built, and its creator (Profile → About, or the footer). */
export function AboutScreen() {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  const a = ABOUT[lang];
  useTitle(a.title);
  return (
    <main className="screen flow about">
      <header className="flow-head">
        <a className="back" href={href.profile} aria-label={t(lang, "profile")}>
          ‹
        </a>
        <div>
          <p className="eyebrow" lang={tl}>
            {t(lang, "profile")}
          </p>
          <h1 className="flow-title" lang={tl}>
            {a.title}
          </h1>
        </div>
      </header>
      {a.sections.map((s) => (
        <section key={s.heading} className="about-section" lang={tl}>
          <h2>{s.heading}</h2>
          {s.paras.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}
      <p className="notice" lang={tl}>
        {a.review}
      </p>
      <p className="hint" lang={tl}>
        {a.privacy}
      </p>
      <Footer lang={lang} about={false} />
    </main>
  );
}
