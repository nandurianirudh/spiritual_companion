import { useMemo, useState } from "react";
import { FAQ } from "../content/faq";
import { useProfile } from "../profile/profile";
import { Footer } from "../ui/Footer";
import { pagesLabel, tx } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { PageHead } from "./AboutScreen";

/**
 * FAQ (user-approved 2026-12-20): one language at a time. App questions first, then the
 * Sandhyavandanam book's questions (JET, 2001) in its own numbering, then reference lists from the
 * back of the book. English answers are an AI translation checked against the Telugu (note on top).
 */
export function FaqScreen() {
  const [{ lang }] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  const title = tx(lang, "తరచుగా అడిగే ప్రశ్నలు", "Frequently asked questions");
  useTitle(tx(lang, "తరచుగా అడిగే ప్రశ్నలు", "FAQ"));
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const sections = useMemo(
    () =>
      FAQ.sections
        .map((s) => ({ ...s, items: q ? s.items.filter((i) => `${i.q[lang]} ${i.a[lang]}`.toLowerCase().includes(q)) : s.items }))
        .filter((s) => s.items.length > 0),
    [q, lang],
  );

  return (
    <main className="screen flow about faq">
      <PageHead title={title} lang={lang} />
      {lang === "en" && <p className="notice">{FAQ.aiNote}</p>}
      <input
        className="faq-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={tx(lang, "ప్రశ్నలలో వెతకండి", "Search the questions")}
        aria-label={tx(lang, "ప్రశ్నలలో వెతకండి", "Search the questions")}
        lang={tl}
      />
      {sections.length === 0 && (
        <p className="hint" lang={tl}>
          {tx(lang, "ఏ ప్రశ్నా సరిపోలలేదు.", "No question matches that.")}
        </p>
      )}
      {sections.map((s) => (
        <section key={s.id} className="faq-section" aria-labelledby={`faq-${s.id}`} lang={tl}>
          <h2 id={`faq-${s.id}`}>{s.title[lang]}</h2>
          {s.id === "basics" && <p className="hint">{FAQ.source[lang]}</p>}
          {s.note && <p className="hint">{s.note[lang]}</p>}
          {s.items.map((i) => (
            <details key={i.id} id={i.id} className="faq-item" open={!!q}>
              <summary>
                {i.book ? <span className="faq-num">{i.book}.</span> : null} {i.q[lang]}
              </summary>
              <Answer text={i.a[lang]} />
              {i.own && (
                <>
                  <h3>{tx(lang, "వారి మాటల్లో", "In his own words")}</h3>
                  {i.own[lang].map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </>
              )}
              {i.link && (
                <p>
                  <a className="link" href={i.link} target="_blank" rel="noopener noreferrer">
                    {tx(lang, "లింక్డ్‌ఇన్‌లో నండూరి అనిరుధ్", "Find Nanduri Anirudh on LinkedIn")} ↗
                  </a>
                </p>
              )}
              {i.page && (
                <p className="faq-page">
                  {i.ours ? tx(lang, "జాబితా: పుస్తకం, ", "List from the book, ") : tx(lang, "పుస్తకం, ", "Book, ")}
                  {pagesLabel(lang, String(i.page))}
                </p>
              )}
            </details>
          ))}
        </section>
      ))}
      <Footer lang={lang} hide="faq" />
    </main>
  );
}

/** Paragraphs split by blank lines; runs of "- " lines become a list; "1." lines stay as written. */
export function Answer({ text }: { text: string }) {
  const blocks: ({ kind: "p"; text: string } | { kind: "ul"; items: string[] })[] = [];
  for (const para of text.split(/\n{2,}/)) {
    const lines = para.split("\n").map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const last = blocks[blocks.length - 1];
      if (line.startsWith("- ")) {
        if (last?.kind === "ul") last.items.push(line.slice(2));
        else blocks.push({ kind: "ul", items: [line.slice(2)] });
      } else blocks.push({ kind: "p", text: line });
    }
  }
  return (
    <>
      {blocks.map((b, n) =>
        b.kind === "ul" ? (
          <ul key={n}>
            {b.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : (
          <p key={n}>{b.text}</p>
        ),
      )}
    </>
  );
}

