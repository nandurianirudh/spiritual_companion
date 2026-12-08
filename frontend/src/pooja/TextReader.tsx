import { useEffect, useRef, useState } from "react";
import { fetchText, type Lang, type Length, type TextResponse } from "../api/client";
import { countOf, t } from "../ui/i18n";
import { glue } from "./flow";
import { SIZES, useReaderPrefs } from "./readerPrefs";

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

export function Verse({ lines, lang, className = "" }: { lines: string[]; lang: Lang; className?: string }) {
  return (
    <p className={`verse reading verse-${lang} ${className}`} lang={lang === "te" ? "te" : "sa-Latn"}>
      {lines.map((l, i) => (
        <span key={i}>
          {glue(l)}
          <br />
        </span>
      ))}
    </p>
  );
}

/** Screen Wake Lock while the reader is open, if the user wants it and the browser has it. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let live = true;
    const get = () =>
      navigator.wakeLock
        .request("screen")
        .then((l) => {
          if (live) lock = l;
          else l.release();
        })
        .catch(() => {});
    get();
    const onVis = () => document.visibilityState === "visible" && get();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", onVis);
      lock?.release().catch(() => {});
    };
  }, [on]);
}

type Status = "todo" | "done" | "skipped";

/**
 * Full-screen read-along (user-approved mockups A + B): the current text
 * scrolls as a whole with the current verse highlighted; tap any verse to
 * jump. Skip moves to the next text, Done closes. Tapping the title opens a
 * jump list with every text's status, per-text Skip, "finish all", text size
 * and keep-screen-on.
 */
export function ReadAlong({
  ids,
  lang,
  length,
  heading,
  onClose,
}: {
  ids: string[];
  lang: Lang;
  length: Length;
  heading: string;
  onClose: () => void;
}) {
  const texts = useTexts(ids, lang, length);
  const [prefs, setPrefs] = useReaderPrefs();
  const [ti, setTi] = useState(0);
  const [vi, setVi] = useState(0);
  const [status, setStatus] = useState<Status[]>(() => ids.map(() => "todo"));
  const [sheet, setSheet] = useState(false);
  const verseRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useWakeLock(prefs.awake);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    verseRefs.current[vi]?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [ti, vi]);

  const cur = texts?.[ti];
  const verses = cur?.verses ?? [];
  const mark = (i: number, s: Status) => setStatus((x) => x.map((v, j) => (j === i ? s : v)));
  const nextTodo = (from: number, st = status) => {
    for (let j = from + 1; j < ids.length; j++) if (st[j] === "todo") return j;
    return -1;
  };
  const openText = (j: number) => {
    setTi(j);
    setVi(0);
    setSheet(false);
  };
  const leaveText = (s: Status) => {
    const st = status.map((v, j) => (j === ti ? s : v));
    setStatus(st);
    const j = nextTodo(ti, st);
    if (j < 0) onClose();
    else openText(j);
  };
  const next = () => (vi < verses.length - 1 ? setVi(vi + 1) : leaveText("done"));
  const lastVerse = vi >= verses.length - 1;
  const moreTexts = nextTodo(ti) >= 0;
  const tl = lang === "te" ? "te" : undefined;
  const size = (d: number) => setPrefs({ ...prefs, size: Math.max(0, Math.min(SIZES.length - 1, prefs.size + d)) });
  const sizer = (
    <div className="pill" role="group" aria-label="Text size">
      <button type="button" onClick={() => size(-1)} disabled={prefs.size === 0} aria-label="Smaller text">
        A−
      </button>
      <button type="button" onClick={() => size(1)} disabled={prefs.size === SIZES.length - 1} aria-label="Larger text">
        A+
      </button>
    </div>
  );

  return (
    <div className="readalong" role="dialog" aria-modal="true" aria-label={cur?.title ?? heading} style={{ ["--read-size" as string]: `${SIZES[prefs.size]}rem` }}>
      <div className="ra-top">
        <button type="button" className="home" onClick={onClose} aria-label={t(lang, "done")}>
          ✕
        </button>
        <button type="button" className="ra-title" onClick={() => setSheet(true)} aria-haspopup="dialog">
          <small lang={tl}>
            {heading} · {countOf(lang, ti + 1, ids.length)}
          </small>
          <b lang={tl}>{cur?.title ?? (texts ? ids[ti] : "…")} ▾</b>
        </button>
        {sizer}
      </div>
      {ids.length > 1 && texts && (
        <div className="ra-chips">
          {texts.map((x, j) => (
            <button
              key={j}
              type="button"
              className={`chip ${j === ti ? "cur" : status[j]}`}
              onClick={() => openText(j)}
              aria-current={j === ti ? "true" : undefined}
              lang={tl}
            >
              {status[j] === "done" ? "✓ " : status[j] === "skipped" ? "⏭ " : ""}
              {x?.title ?? ids[j]}
            </button>
          ))}
        </div>
      )}

      <div className="ra-scroll">
        {texts === undefined && (
          <div className="skeleton" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
        {texts && !cur && (
          <p className="notice error" role="alert" lang={tl}>
            {t(lang, "couldntLoad")}
          </p>
        )}
        {verses.map((v, j) => (
          <button
            key={`${ti}-${j}`}
            type="button"
            ref={(el) => {
              verseRefs.current[j] = el;
            }}
            className={`ra-verse ${j < vi ? "past" : j === vi ? "cur" : ""}`}
            onClick={() => setVi(j)}
            aria-current={j === vi ? "true" : undefined}
          >
            <span className="n">{j + 1}</span>
            <Verse lines={v} lang={lang} />
          </button>
        ))}
        {cur && <p className="hint ra-source">{cur.source}</p>}
      </div>

      <div className="ra-bar">
        <div className="ra-progress" aria-hidden="true">
          <i style={{ width: `${verses.length ? ((vi + 1) / verses.length) * 100 : 0}%` }} />
        </div>
        <div className="ra-btns" lang={tl}>
          <button type="button" className="secondary" onClick={() => leaveText("skipped")}>
            {t(lang, "skip")} ⏭
          </button>
          <button type="button" className="primary" onClick={next}>
            {!lastVerse ? `${t(lang, "nextVerse")} ↓` : moreTexts ? `${t(lang, "nextText")} ›` : `${t(lang, "finishRecitation")} ✓`}
          </button>
          <button type="button" className="secondary" onClick={onClose}>
            {t(lang, "done")} ✓
          </button>
        </div>
      </div>

      {sheet && (
        <div className="ra-sheet-wrap" onClick={() => setSheet(false)}>
          <div className="ra-sheet" role="dialog" aria-label={heading} onClick={(e) => e.stopPropagation()}>
            <div className="grab" aria-hidden="true" />
            <p className="step-kind" lang={tl}>
              {heading} · {t(lang, "recited")}
            </p>
            <ul className="ra-list">
              {(texts ?? []).map((x, j) => (
                <li key={j} className={j === ti ? "cur" : undefined}>
                  <button type="button" className="ra-item" onClick={() => openText(j)}>
                    <span aria-hidden="true">{j === ti ? "▶" : status[j] === "done" ? "✓" : status[j] === "skipped" ? "⏭" : "○"}</span>
                    <b lang={tl}>{x?.title ?? ids[j]}</b>
                    <small>{j === ti ? `${vi + 1} / ${verses.length}` : (x?.verses.length ?? "")}</small>
                  </button>
                  {status[j] === "todo" && (
                    <button type="button" className="secondary small" onClick={() => (j === ti ? leaveText("skipped") : mark(j, "skipped"))} lang={tl}>
                      {t(lang, "skip")}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <label className="ra-switch">
              <span lang={tl}>{t(lang, "keepAwake")}</span>
              <input type="checkbox" checked={prefs.awake} onChange={(e) => setPrefs({ ...prefs, awake: e.target.checked })} />
            </label>
            <div className="ra-switch">
              <span lang={tl}>{t(lang, "textSize")}</span>
              {sizer}
            </div>
            <button type="button" className="primary" onClick={onClose} lang={tl}>
              {t(lang, "finishAll")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
