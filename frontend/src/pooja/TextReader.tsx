import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fetchText, type Lang, type Length, type TextResponse } from "../api/client";
import { countOf, t, tx } from "../ui/i18n";
import { SandhyaDiagram, isDiagram } from "../sandhya/SandhyaDiagram";
import { Sheet } from "../ui/Sheet";
import { reducedMotion } from "../ui/swipe";
import { useDialog } from "../ui/useDialog";
import { glue } from "./flow";
import { firstVisible, fromTextResponse, startPlace, stripSvara, type ReadPlace, type ReadText, type ReadVerse, type Status } from "./recite";
import { SCALES, useReaderPrefs } from "./readerPrefs";
import { Loading } from "../ui/Loading";
import { useReconnects } from "../api/offline";

/** Loads texts in order; undefined while loading, null entries for texts that failed. */
export function useTexts(ids: string[], lang: Lang, length: Length): (TextResponse | null)[] | undefined {
  // Keyed by the ids' contents, not the array's identity (callers build a new array each render).
  const idsKey = ids.join(",");
  const key = `${idsKey}|${lang}|${length}`;
  const [texts, setTexts] = useState<{ key: string; list: (TextResponse | null)[] } | undefined>();
  const net = useReconnects();
  useEffect(() => {
    let live = true;
    const list = idsKey ? idsKey.split(",") : [];
    Promise.all(list.map((id) => fetchText(id, lang, length))).then((got) => live && setTexts({ key, list: got }));
    return () => {
      live = false;
    };
  }, [idsKey, key, lang, length, net]);
  return texts?.key === key ? texts.list : undefined;
}

export function Verse({ lines, lang, className = "" }: { lines: string[]; lang: Lang; className?: string }) {
  const [prefs] = useReaderPrefs();
  return (
    <p className={`verse reading verse-${lang} ${className}`} lang={lang === "te" ? "te" : "sa-Latn"}>
      {lines.map((l, i) => (
        <span key={i}>
          {glue(prefs.svaras ? l : stripSvara(l))}
          <br />
        </span>
      ))}
    </p>
  );
}

/** Show / hide the svara marks (one device setting, shared with the reader and the You tab). */
export function SvaraToggle({ lang }: { lang: Lang }) {
  const [prefs, setPrefs] = useReaderPrefs();
  const tl = lang === "te" ? "te" : undefined;
  return (
    <button
      type="button"
      role="switch"
      className="svara-toggle"
      aria-checked={prefs.svaras}
      onClick={() => setPrefs({ ...prefs, svaras: !prefs.svaras })}
      lang={tl}
    >
      {t(lang, "hideSvaras")} <b>{t(lang, prefs.svaras ? "on" : "off")}</b>
    </button>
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


/** Icons for the Stutimala's stage directions (mudras are described in words; drawings are in the backlog). */
const CUE_ICONS: Record<string, string> = {
  chamaram: "🪶",
  harati: "🪔",
  theertham: "💧",
  door: "🚪",
  wake: "👏",
  surabhi_mudra: "🤲",
  mriga_mudra: "✋",
};
const cueIcon = (id: string | null | undefined): string | null => (id ? (CUE_ICONS[id] ?? null) : null);

/** One verse of the box / reader: its stage directions (and diagram), its lines, a review tag. */
function VerseBody({ v, lang, rep }: { v: ReadVerse; lang: Lang; rep?: number }) {
  const tl = lang === "te" ? "te" : undefined;
  return (
    <>
      {v.notes?.map((n, i) => {
        const icon = cueIcon(n.diagram);
        return (
          <span key={i} className="ra-note">
            {isDiagram(n.diagram) && <SandhyaDiagram id={n.diagram} lang={lang} />}
            <span className="instruction" lang={tl}>
              {icon && <span aria-hidden="true">{icon} </span>}
              {n.text}
            </span>
          </span>
        );
      })}
      {v.repeat && v.repeat > 1 && (
        <span className="repeat-badge" lang={tl}>
          {rep ? `${rep} / ${v.repeat}` : `× ${v.repeat}`} {tx(lang, "సార్లు", "times")}
        </span>
      )}
      <Verse lines={v.lines} lang={lang} />
      {v.review && (
        <span className="not-in-book" lang={tl}>
          {t(lang, "forReview")}
        </span>
      )}
    </>
  );
}

/** Clip-path from a box on the card to the whole screen. */
function growFrames(r: DOMRect): Keyframe[] {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const inset = (a: number, b: number, c: number, d: number, round: number) =>
    `inset(${Math.max(0, a)}px ${Math.max(0, b)}px ${Math.max(0, c)}px ${Math.max(0, d)}px round ${round}px)`;
  return [{ clipPath: inset(r.top, W - r.right, H - r.bottom, r.left, 14) }, { clipPath: inset(0, 0, 0, 0, 0) }];
}

/**
 * Full-screen read-along (user-approved mockups A + B): the current text
 * scrolls as a whole with the current verse highlighted; tap any verse to
 * jump. Skip moves to the next text, Done closes. Tapping the title opens a
 * jump list with every text's status, per-text Skip, "finish all", text size
 * and keep-screen-on.
 *
 * Opened from a recitation box (`anchor`), it grows out of that box and ⤡
 * shrinks it back into it; `start` / `onClose(place)` carry the reading place
 * both ways.
 *
 * `standalone` (a Library text on its own, user-approved 2026-12-09): one text,
 * Previous instead of Skip, a verse count on Next, "Start over" when resuming,
 * and `onVerse` reports every move so the place can be saved.
 */
export function ReadAlong({
  texts,
  lang,
  heading,
  onClose,
  onPlace,
  start,
  anchor,
  standalone = false,
  onVerse,
}: {
  texts: (ReadText | null)[];
  lang: Lang;
  heading: string;
  onClose: (place: ReadPlace) => void;
  /** Called as closing starts, so the box can scroll to the place before it is revealed. */
  onPlace?: (place: ReadPlace) => void;
  start?: ReadPlace;
  /** The box this reader grows from and shrinks back into. */
  anchor?: () => DOMRect | null;
  standalone?: boolean;
  onVerse?: (verse: number) => void;
}) {
  const n = texts.length;
  const [prefs, setPrefs] = useReaderPrefs();
  const [ti, setTi] = useState(start?.text ?? 0);
  const [vi, setVi] = useState(start?.verse ?? 0);
  const [status, setStatus] = useState<Status[]>(() => start?.status ?? startPlace(n).status);
  const [sheet, setSheet] = useState(false);
  const verseRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const closing = useRef(false);
  useWakeLock(prefs.awake);

  const close = (place: ReadPlace) => {
    if (closing.current) return;
    closing.current = true;
    onPlace?.(place);
    const r = anchor?.();
    const el = root.current;
    if (!r || !el || reducedMotion() || !el.animate) return onClose(place);
    el.animate(growFrames(r).reverse(), { duration: 280, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" })
      .finished.then(() => onClose(place))
      .catch(() => onClose(place));
  };
  const here = (st = status): ReadPlace => ({ text: ti, verse: vi, status: st });

  // Grow out of the box once, on open (the anchor at that moment).
  const openedFrom = useRef(anchor);
  useLayoutEffect(() => {
    const r = openedFrom.current?.();
    const el = root.current;
    if (r && el?.animate && !reducedMotion()) el.animate(growFrames(r), { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, []);

  // Focus moves in and is trapped; Esc closes (the jump list first); focus returns to ⤢.
  useDialog(root, () => close(here()));
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const behavior = still ? "auto" : "smooth";
    const el = verseRefs.current[vi];
    if (el) el.scrollIntoView({ block: "center", behavior });
    else scroller.current?.scrollTo?.({ top: 0, behavior }); // the pinned pallavi
  }, [ti, vi]);
  useEffect(() => onVerse?.(vi), [vi, onVerse]);

  const cur = texts[ti];
  const verses = cur?.verses ?? [];
  // A sankirtana's pallavi stays pinned above the charanams (user, 2027-01-01), which count from 1.
  const pallavi = cur?.pallavi ? verses[0] : undefined;
  const place = !pallavi
    ? countOf(lang, vi + 1, verses.length)
    : vi === 0
      ? tx(lang, "పల్లవి", "Pallavi")
      : tx(lang, `చరణం ${vi} / ${verses.length - 1}`, `Charanam ${vi} of ${verses.length - 1}`);
  const mark = (i: number, s: Status) => setStatus((x) => x.map((v, j) => (j === i ? s : v)));
  const nextTodo = (from: number, st = status) => {
    for (let j = from + 1; j < n; j++) if (st[j] === "todo") return j;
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
    if (j < 0) close({ text: ti, verse: vi, status: st });
    else openText(j);
  };
  // A verse the book says to say twice (sattumurai) takes two Nexts: 1/2, then 2/2.
  const [repAt, setRepAt] = useState({ at: "", n: 1 });
  const at = `${ti}-${vi}`;
  const rep = repAt.at === at ? repAt.n : 1;
  const times = verses[vi]?.repeat ?? 1;
  const again = rep < times;
  const next = () =>
    again ? setRepAt({ at, n: rep + 1 }) : vi < verses.length - 1 ? setVi(vi + 1) : leaveText("done");
  const lastVerse = vi >= verses.length - 1;
  const moreTexts = nextTodo(ti) >= 0;
  const tl = lang === "te" ? "te" : undefined;
  const size = (d: number) => setPrefs({ ...prefs, size: Math.max(0, Math.min(SCALES.length - 1, prefs.size + d)) });
  const sizer = (
    <div className="pill" role="group" aria-label={t(lang, "textSize")}>
      <button type="button" onClick={() => size(-1)} disabled={prefs.size === 0} aria-label={tx(lang, "అక్షరాలు చిన్నగా", "Smaller text")} lang={tl}>
        {tx(lang, "అ−", "A−")}
      </button>
      <button type="button" onClick={() => size(1)} disabled={prefs.size === SCALES.length - 1} aria-label={tx(lang, "అక్షరాలు పెద్దగా", "Larger text")} lang={tl}>
        {tx(lang, "అ+", "A+")}
      </button>
    </div>
  );

  return (
    <div
      ref={root}
      className="readalong"
      role="dialog"
      aria-modal="true"
      aria-label={cur?.title ?? heading}
      data-noswipe=""
    >
      <div className="ra-top">
        <button
          type="button"
          className="home"
          onClick={() => close(here())}
          aria-label={anchor ? t(lang, "shrink") : t(lang, "close")}
          title={anchor ? t(lang, "shrink") : undefined}
        >
          {anchor ? "⤡" : "✕"}
        </button>
        <button type="button" className="ra-title" onClick={() => setSheet(true)} aria-haspopup="dialog">
          <small lang={tl}>{standalone ? heading : `${heading} · ${countOf(lang, ti + 1, n)}`}</small>
          <b lang={tl}>{cur?.title ?? "…"} ▾</b>
        </button>
        {sizer}
      </div>
      {n > 1 && (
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
              {x?.title ?? "…"}
            </button>
          ))}
        </div>
      )}

      {standalone && (start?.verse ?? 0) > 0 && (
        <div className="ra-resume" lang={tl}>
          <span>
            {pallavi
              ? tx(lang, `${start!.verse}వ చరణం నుండి కొనసాగుతోంది`, `Picking up at charanam ${start!.verse}`)
              : tx(lang, `${start!.verse + 1}వ శ్లోకం నుండి కొనసాగుతోంది`, `Picking up at verse ${start!.verse + 1}`)}
          </span>
          <button type="button" className="secondary small" onClick={() => setVi(0)}>
            {t(lang, "startOver")}
          </button>
        </div>
      )}
      {pallavi && (
        <section className={`ra-pallavi ${vi === 0 ? "cur" : ""}`} aria-label={tx(lang, "పల్లవి", "Pallavi")} aria-current={vi === 0 ? "true" : undefined} tabIndex={0}>
          <p className="ra-pallavi-tag" lang={tl}>
            {tx(lang, "పల్లవి · ప్రతి చరణం తర్వాత మళ్ళీ", "Pallavi · again after each charanam")}
          </p>
          <VerseBody v={pallavi} lang={lang} />
        </section>
      )}
      <div className="ra-scroll" ref={scroller}>
        {!cur && (
          <p className="notice error" role="alert" lang={tl}>
            {t(lang, "couldntLoad")}
          </p>
        )}
        {verses.map((v, j) => pallavi && j === 0 ? null : (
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
            <span className="n">{pallavi ? j : j + 1}</span>
            <VerseBody v={v} lang={lang} rep={j === vi ? rep : undefined} />
          </button>
        ))}
        {cur?.source && <p className="hint ra-source">{cur.source}</p>}
      </div>

      <div className="ra-bar">
        <div className="ra-progress" aria-hidden="true">
          <i style={{ width: `${verses.length ? ((vi + 1) / verses.length) * 100 : 0}%` }} />
        </div>
        <div className="ra-btns" lang={tl}>
          {standalone ? (
            <button type="button" className="secondary" onClick={() => setVi(Math.max(0, vi - 1))} disabled={vi === 0}>
              ↑ {t(lang, "prevVerse")}
            </button>
          ) : (
            <button type="button" className="secondary" onClick={() => leaveText("skipped")}>
              {t(lang, "skip")} ⏭
            </button>
          )}
          <button type="button" className="primary" onClick={next}>
            {again ? `${tx(lang, "మళ్ళీ చదవండి", "Say it again")} ↻` : !lastVerse ? `${t(lang, "nextVerse")} ↓` : moreTexts ? `${t(lang, "nextText")} ›` : `${t(lang, "finishRecitation")} ✓`}
            {standalone && verses.length > 0 && <small className="ra-count">{place}</small>}
          </button>
          <button type="button" className="secondary" onClick={() => close(here())}>
            {t(lang, "done")} ✓
          </button>
        </div>
      </div>

      {sheet && (
        <Sheet label={heading} onClose={() => setSheet(false)} closeLabel={t(lang, "close")}>
            <p className="step-kind" lang={tl}>
              {heading} · {t(lang, "recited")}
            </p>
            <ul className="ra-list">
              {texts.map((x, j) => (
                <li key={j} className={j === ti ? "cur" : undefined}>
                  <button type="button" className="ra-item" onClick={() => openText(j)}>
                    <span aria-hidden="true">{j === ti ? "▶" : status[j] === "done" ? "✓" : status[j] === "skipped" ? "⏭" : "○"}</span>
                    <b lang={tl}>{x?.title ?? "…"}</b>
                    <small lang={tl}>{j === ti ? (pallavi ? place : `${vi + 1} / ${verses.length}`) : (x?.verses.length ?? "")}</small>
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
            {texts.some((x) => x?.hasSvara) && (
              <label className="ra-switch">
                <span lang={tl}>{t(lang, "svaras")}</span>
                <input type="checkbox" checked={prefs.svaras} onChange={(e) => setPrefs({ ...prefs, svaras: e.target.checked })} />
              </label>
            )}
            <div className="ra-switch">
              <span lang={tl}>{t(lang, "textSize")}</span>
              {sizer}
            </div>
            <button type="button" className="primary" onClick={() => close(here())} lang={tl}>
              {t(lang, "finishAll")}
            </button>
        </Sheet>
      )}
    </div>
  );
}

/** Loads recitation texts by id for the box / reader. */
export function useReadTexts(ids: string[], lang: Lang, length: Length): (ReadText | null)[] | undefined {
  const texts = useTexts(ids, lang, length);
  return texts?.map((x) => (x ? fromTextResponse(x) : null));
}

/**
 * A recitation on its card (user-approved 2026-12-09): the texts in a box
 * that scrolls on its own; ⤢ grows the box into the full-screen reader at the
 * verse you were on, and ⤡ there shrinks it back, scrolled to where you
 * stopped (that verse stays highlighted).
 */
export function RecitationBox({
  texts,
  lang,
  heading,
  onReading,
}: {
  texts: (ReadText | null)[] | undefined;
  lang: Lang;
  heading: string;
  onReading?: (reading: boolean) => void;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<ReadPlace | null>(null);
  const [start, setStart] = useState<ReadPlace | null>(null);
  const tl = lang === "te" ? "te" : undefined;
  const key = (texts ?? []).map((x) => x?.title ?? "").join("|");
  // A different selection of texts (ticks, Short/Long, script) starts afresh.
  useEffect(() => setPlace(null), [key]);

  const verseEls = () => Array.from(scroller.current?.querySelectorAll<HTMLElement>("[data-t]") ?? []);
  const expand = () => {
    const sc = scroller.current;
    const els = verseEls();
    if (!sc || !texts) return;
    const i = firstVisible(
      els.map((e) => e.offsetTop - sc.offsetTop + e.offsetHeight),
      sc.scrollTop,
    );
    const el = els[i];
    const at = el ? { text: Number(el.dataset.t), verse: Number(el.dataset.v) } : { text: 0, verse: 0 };
    setStart({ ...at, status: place?.status ?? startPlace(texts.length).status });
    setOpen(true);
    onReading?.(true);
  };
  const shrink = (p: ReadPlace) => {
    setPlace(p);
    setOpen(false);
    onReading?.(false);
  };
  // Back from the reader: scroll the box to where reading stopped.
  useLayoutEffect(() => {
    const sc = scroller.current;
    if (!place || !sc) return;
    const el = sc.querySelector<HTMLElement>(`[data-t="${place.text}"][data-v="${place.verse}"]`);
    if (el) sc.scrollTop = el.offsetTop - sc.offsetTop - 6;
  }, [place]);

  if (texts === undefined)
    return (
      <Loading lang={lang} lines={2} />
    );
  const many = texts.length > 1;
  return (
    <div className="recite-box" ref={box}>
      <div className="rb-head">
        <span className="rb-hint" lang={tl}>
          {t(lang, "scrollToRead")}
        </span>
        {texts.some((x) => x?.hasSvara) && <SvaraToggle lang={lang} />}
        <button type="button" className="rb-expand" onClick={expand} lang={tl}>
          <span aria-hidden="true">⤢</span> {t(lang, "fullScreen")}
        </button>
      </div>
      <div className="rb-scroll" ref={scroller} tabIndex={0} aria-label={heading}>
        {texts.map((x, ti) =>
          x ? (
            <div key={ti} className="rb-text">
              {many && (
                <p className="rb-title" lang={tl}>
                  {x.title}
                </p>
              )}
              {x.verses.map((v, vi) => (
                <div
                  key={vi}
                  data-t={ti}
                  data-v={vi}
                  className={`rb-verse ${place && place.text === ti && place.verse === vi ? "cur" : ""}`}
                >
                  <span className="n">{vi + 1}</span>
                  <div>
                    <VerseBody v={v} lang={lang} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p key={ti} className="notice error" role="alert" lang={tl}>
              {t(lang, "couldntLoad")}
            </p>
          ),
        )}
      </div>
      {open && start && (
        <ReadAlong texts={texts} lang={lang} heading={heading} start={start} anchor={() => box.current?.getBoundingClientRect() ?? null} onPlace={setPlace} onClose={shrink} />
      )}
    </div>
  );
}
