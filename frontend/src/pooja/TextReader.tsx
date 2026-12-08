import { useEffect, useState } from "react";
import { fetchText, type Lang, type Length, type TextResponse } from "../api/client";
import { countOf, t } from "../ui/i18n";

/** Loads texts in order; undefined while loading, null entries for texts that failed. */
export function useTexts(ids: string[], lang: Lang, length: Length): (TextResponse | null)[] | undefined {
  const key = `${ids.join(",")}|${lang}|${length}`;
  const [texts, setTexts] = useState<{ key: string; list: (TextResponse | null)[] } | undefined>();
  useEffect(() => {
    let live = true;
    Promise.all(ids.map((id) => fetchText(id, lang, length))).then((list) => live && setTexts({ key, list }));
    return () => {
      live = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return texts?.key === key ? texts.list : undefined;
}

export function Verse({ lines, lang }: { lines: string[]; lang: Lang }) {
  return (
    <p className={`verse reading verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
      {lines.map((l, i) => (
        <span key={i}>
          {l}
          <br />
        </span>
      ))}
    </p>
  );
}

/** Verse-by-verse reader for one run of recitations, with a thin sub-bar per text. */
export function TextReader({ ids, lang, length, onFinish }: { ids: string[]; lang: Lang; length: Length; onFinish: () => void }) {
  const texts = useTexts(ids, lang, length);
  const [pos, setPos] = useState({ text: 0, verse: 0 });

  if (texts === undefined) return <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>;
  const cur = texts[pos.text];
  const verses = cur?.verses ?? [];
  const atEnd = pos.text === texts.length - 1 && pos.verse >= verses.length - 1;
  const next = () => {
    if (pos.verse < verses.length - 1) setPos({ ...pos, verse: pos.verse + 1 });
    else if (pos.text < texts.length - 1) setPos({ text: pos.text + 1, verse: 0 });
    else onFinish();
  };
  const prev = () => {
    if (pos.verse > 0) setPos({ ...pos, verse: pos.verse - 1 });
    else if (pos.text > 0) setPos({ text: pos.text - 1, verse: Math.max(0, (texts[pos.text - 1]?.verses.length ?? 1) - 1) });
  };

  return (
    <div className="reader">
      <p className="step-kind">
        {cur?.title ?? ids[pos.text]} · {countOf(lang, pos.text + 1, texts.length)}
      </p>
      {cur ? (
        <>
          <p className="reader-count">
            {t(lang, "verse")} {countOf(lang, pos.verse + 1, verses.length)}
          </p>
          <ol className="dots" aria-hidden="true">
            {verses.map((_, i) => (
              <li key={i} className={i < pos.verse ? "done" : i === pos.verse ? "current" : undefined} />
            ))}
          </ol>
          <Verse lines={verses[pos.verse] ?? []} lang={lang} />
          <p className="hint">{cur.source}</p>
        </>
      ) : (
        <p className="notice error" role="alert">
          {t(lang, "couldntLoad")}
        </p>
      )}
      <div className="reader-nav">
        <button type="button" className="secondary" onClick={prev} disabled={pos.text === 0 && pos.verse === 0}>
          ‹ {t(lang, "prevVerse")}
        </button>
        <button type="button" className="primary" onClick={next}>
          {atEnd || !cur ? t(lang, "finishRecitation") : `${t(lang, "nextVerse")} ›`}
        </button>
      </div>
    </div>
  );
}
