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

  // Sections start closed (user-approved 2026-12-20, picture 25). A search opens every
  // section that has a match; clearing it goes back to what the reader had open.
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (id: string, isOpen: boolean) => {
    if (q) return;
    setOpen((prev) => {
      if (prev.has(id) === isOpen) return prev;
      const next = new Set(prev);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });
  };
  const [noteMore, setNoteMore] = useState(false);

  return (
    <main className="screen flow about faq">
      <PageHead title={title} lang={lang} />
      {lang === "en" && (
        <p className="notice faq-note">
          {noteMore ? FAQ.aiNote : "English is an AI translation of the Telugu book."}{" "}
          {!noteMore && (
            <button type="button" className="link-btn" onClick={() => setNoteMore(true)}>
              Read more
            </button>
          )}
        </p>
      )}
      <input
        className="faq-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={tx(lang, "ప్రశ్నలలో వెతకండి", "Search the questions")}
        aria-label={tx(lang, "ప్రశ్నలలో వెతకండి", "Search the questions")}
        lang={tl}
      />
      <p className="hint" lang={tl}>
        {tx(lang, "విభాగాన్ని తెరవడానికి దాని మీద నొక్కండి, జవాబు కోసం ప్రశ్న మీద నొక్కండి.", "Tap a section to open it, then a question for its answer.")}
      </p>
      {sections.length === 0 && (
        <p className="hint" lang={tl}>
          {tx(lang, "ఏ ప్రశ్నా సరిపోలలేదు.", "No question matches that.")}
        </p>
      )}
      {sections.map((s) => (
        <details
          key={s.id}
          className="faq-section"
          open={!!q || open.has(s.id)}
          onToggle={(e) => toggle(s.id, e.currentTarget.open)}
          lang={tl}
        >
          <summary className="faq-sec-head">
            <h2 id={`faq-${s.id}`}>{s.title[lang]}</h2>
            <span className="faq-count">{tx(lang, `${s.items.length} ప్రశ్నలు`, `${s.items.length} ${s.items.length === 1 ? "question" : "questions"}`)}</span>
            <Chevron />
          </summary>
          <div className="faq-sec-body">
            {s.id === "basics" && <p className="hint">{FAQ.source[lang]}</p>}
            {s.note && <p className="hint">{s.note[lang]}</p>}
            {s.items.map((i, n) => (
              <details key={i.id} id={i.id} className="faq-item" open={!!q || undefined}>
                <summary>
                  <span className="faq-num">{n + 1}.</span>
                  <span className="faq-q">{i.q[lang]}</span>
                  <Chevron />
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
                {i.page && <p className="faq-page">{sourceLine(lang, i)}</p>}
              </details>
            ))}
          </div>
        </details>
      ))}
      <Footer lang={lang} hide="faq" />
    </main>
  );
}

/** Where an answer comes from: the book's own question number (if any) and page. */
export function sourceLine(lang: "te" | "en", i: { book?: number; page?: number | string; ours?: boolean }): string {
  const page = pagesLabel(lang, String(i.page));
  if (i.ours) return tx(lang, `జాబితా: పుస్తకం, ${page}`, `List from the book, ${page}`);
  if (i.book) return tx(lang, `పుస్తకం, ప్రశ్న ${i.book} · ${page}`, `Book, question ${i.book} · ${page}`);
  return tx(lang, `పుస్తకం, ${page}`, `Book, ${page}`);
}

function Chevron() {
  return (
    <svg className="faq-chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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

