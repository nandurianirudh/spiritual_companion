import { href } from "../nav/route";
import { useCallback, useEffect, useRef, useState } from "react";
import { fromTextResponse } from "../pooja/recite";
import { ReadAlong, SvaraToggle, Verse, useTexts } from "../pooja/TextReader";
import { addRecent } from "./recent";
import { shortcut } from "./search";
import { fetchSearchIndex } from "../api/client";
import { getPlace, setPlace } from "./readPlace";
import { useProfile } from "../profile/profile";
import { backLabel, t, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { TextSizeButton } from "../ui/TextSize";
import { useLengthPill } from "../ui/lengthPill";
import { useTitle } from "../ui/useTitle";

/**
 * One recitation text on its own (Library), Short or Long per the header pill
 * (shown only when the text has a short version).
 * `verse` (from a Library search, counted in the Long text) scrolls to that verse and marks it.
 * It opens as plain text; ▶ starts the read-along reader (user-approved
 * 2026-12-09), which resumes where you stopped and forgets that once finished.
 */
export function TextView({ id, verse }: { id: string; verse?: number }) {
  const [profile] = useProfile();
  const { lang, length } = profile;
  const texts = useTexts([id], lang, length);
  const text = texts?.[0];
  // The search counts verses in the Long text; find the same one in the version on screen.
  const long = useTexts(verse ? [id] : [], lang, "long")?.[0];
  const wanted = verse ? long?.verses[verse - 1]?.join("\n") : undefined;
  const target = wanted && text ? (length === "long" ? verse! - 1 : text.verses.findIndex((v) => v.join("\n") === wanted)) : null;
  useEffect(() => addRecent(id), [id]);
  const [code, setCode] = useState<string>();
  useEffect(() => {
    let live = true;
    fetchSearchIndex(lang).then((x) => live && setCode(shortcut(x?.entries.find((e) => e.id === id)?.titles.en)));
    return () => {
      live = false;
    };
  }, [id, lang]);
  const targetRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (target !== null && target > 0) targetRef.current?.scrollIntoView({ block: "center" });
  }, [target]);
  const tl = lang === "te" ? "te" : undefined;
  useTitle(text?.title ?? t(lang, "library")); // never the generic "Texts" (fix 11)
  useLengthPill(!!text?.has_short); // a text with one version has nothing to switch
  const [reading, setReading] = useState<number | null>(null);
  const [saved, setSaved] = useState(() => getPlace(id, lang, length));
  const save = useCallback((verse: number) => setPlace(id, lang, length, verse), [id, lang, length]);
  // Script or length changed: a different text, with its own place.
  const [shown, setShown] = useState(`${lang}|${length}`);
  if (shown !== `${lang}|${length}`) {
    setShown(`${lang}|${length}`);
    setSaved(getPlace(id, lang, length));
  }
  const open = (verse: number) => setReading(verse);
  return (
    <main className="screen flow">
      <header className="flow-head">
        <a className="back" href={href.library()} aria-label={backLabel(lang, "library")}>
          ‹
        </a>
        <div>
          <p className="eyebrow" lang={tl}>
            {t(lang, "library")}
            {text && ` · ${tx(lang, "సంఖ్య", "No.")} ${text.number}${code ? ` · ${code}` : ""}`}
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
            <button type="button" className="primary ra-start" onClick={() => open(saved)} lang={tl}>
              ▶ {saved === 0
                ? t(lang, "startReadAlong")
                : text.kind === "sankirtana"
                  ? tx(lang, `${saved}వ చరణం నుండి పఠనం కొనసాగించు`, `Continue read-along at charanam ${saved}`)
                  : tx(lang, `${saved + 1}వ శ్లోకం నుండి పఠనం కొనసాగించు`, `Continue read-along at verse ${saved + 1}`)}
            </button>
            {saved > 0 && (
              <button type="button" className="link ra-from-start" onClick={() => open(0)} lang={tl}>
                {text.kind === "sankirtana" ? tx(lang, "పల్లవి నుండి", "Start from the pallavi") : t(lang, "fromVerse1")}
              </button>
            )}
            <p className="hint">
              {lang === "en" ? pageRange(text.source) : text.source}
              {text.has_short && ` · ${t(lang, text.length === "short" ? "short" : "long")}`}
            </p>
            {text.note && (
              <p className="text-note" lang={tl}>
                <span aria-hidden="true">ⓘ </span>
                {text.note}
              </p>
            )}
            <div className="svara-row">
              <TextSizeButton lang={lang} />
              {text.has_svara && <SvaraToggle lang={lang} />}
            </div>
            {target === -1 && (
              <p className="notice" role="status" lang={tl}>
                {tx(lang, "మీరు వెతికిన పంక్తి దీర్ఘ పాఠంలో ఉంది. పైన దీర్ఘం ఎంచుకోండి.", "The line you searched for is in the Long version. Choose Long above.")}
              </p>
            )}
            <div className="text-full">
              {text.verses.map((v, i) => (
                <div key={i} ref={i === target ? targetRef : undefined} className={i === target ? "verse-found" : undefined}>
                  <Verse lines={v} lang={lang} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      {text && reading !== null && (
        <ReadAlong
          standalone
          texts={[fromTextResponse(text)]}
          lang={lang}
          heading={t(lang, "library")}
          start={{ text: 0, verse: reading, status: ["todo"] }}
          onVerse={save}
          onClose={(p) => {
            const verse = p.status[0] === "done" ? 0 : p.verse;
            save(verse);
            setSaved(verse);
            setReading(null);
          }}
        />
      )}
    </main>
  );
}

/** "Book p.114-119" reads "Book, pp. 114-119"; "p.5" reads "p. 5" (fix 11). */
export function pageRange(source: string): string {
  return source.replace(/\s*\bp\.\s*(\d+)\s*[-–]\s*(\d+)/g, ", pp. $1-$2").replace(/\s*\bp\.\s*(\d+)\b/g, ", p. $1");
}
