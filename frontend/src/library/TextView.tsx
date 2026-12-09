import { href } from "../nav/route";
import { Verse, useTexts } from "../pooja/TextReader";
import { useProfile } from "../profile/profile";
import { t } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { useTitle } from "../ui/useTitle";

/** One recitation text on its own (Library), Short or Long per the header pill. */
export function TextView({ id }: { id: string }) {
  const [profile] = useProfile();
  const { lang, length } = profile;
  const texts = useTexts([id], lang, length);
  const text = texts?.[0];
  const tl = lang === "te" ? "te" : undefined;
  useTitle(text?.title ?? t(lang, "texts"));
  return (
    <main className="screen flow">
      <header className="flow-head">
        <a className="back" href={href.library()} aria-label={t(lang, "library")}>
          ‹
        </a>
        <div>
          <p className="eyebrow" lang={tl}>
            {t(lang, "library")} · {t(lang, "texts")}
          </p>
          <h1 className="flow-title" lang={tl}>
            {text?.title ?? (texts === undefined ? "…" : id)}
          </h1>
        </div>
      </header>
      <section className="card result">
        {texts === undefined && <Loading lang={lang} lines={3} />}
        {texts !== undefined && !text && (
          <p className="notice error" role="alert" lang={tl}>
            {t(lang, "couldntLoad")}
          </p>
        )}
        {text && (
          <>
            <p className="hint">
              {text.source}
              {text.has_short && ` · ${t(lang, text.length === "short" ? "short" : "long")}`}
            </p>
            <div className="text-full">
              {text.verses.map((v, i) => (
                <Verse key={i} lines={v} lang={lang} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
