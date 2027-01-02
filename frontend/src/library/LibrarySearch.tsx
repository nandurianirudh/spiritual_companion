import { useRef, type ReactNode } from "react";
import type { Lang } from "../api/client";
import { href } from "../nav/route";
import { tx } from "../ui/i18n";
import { GROUP_TITLES } from "./groups";
import { excerpt, type Hit, type Range } from "./search";

export const hitHref = (h: Hit) => (h.group.id === "blocks" ? href.library(h.row.id) : href.libraryText(h.row.id, h.line?.verse));

function Marked({ text, marks }: { text: string; marks: Range[] }) {
  const out: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of marks) {
    out.push(text.slice(at, a), <mark key={a}>{text.slice(a, b)}</mark>);
    at = b;
  }
  out.push(text.slice(at));
  return <>{out}</>;
}

/** The search box: results follow every keystroke, Enter opens the best one, Esc clears. */
export function LibrarySearch({ lang, query, onQuery, onOpen, firstHit }: { lang: Lang; query: string; onQuery: (q: string) => void; onOpen: () => void; firstHit?: Hit }) {
  const input = useRef<HTMLInputElement>(null);
  const label = tx(lang, "తెలుగులో లేదా Englishలో వెతకండి", "Search in English or తెలుగు");
  return (
    <form
      className="lib-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (firstHit) window.location.hash = hitHref(firstHit);
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        ref={input}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        value={query}
        onFocus={onOpen}
        onChange={(e) => onQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && !e.nativeEvent.isComposing && onQuery("")}
        placeholder={label}
        aria-label={label}
      />
      {query && (
        <button
          type="button"
          aria-label={tx(lang, "వెతుకులాట తుడిచివేయి", "Clear search")}
          onClick={() => {
            onQuery("");
            input.current?.focus();
          }}
        >
          ×
        </button>
      )}
    </form>
  );
}

/** The fixed number beside a name; `mark` letters of it highlighted (a number search). */
export function RowNumber({ n, mark = 0 }: { n?: number; mark?: number }) {
  if (n === undefined) return null;
  const s = String(n);
  return (
    <span className="lib-no">
      {mark > 0 && <mark>{s.slice(0, mark)}</mark>}
      {s.slice(mark)}
    </span>
  );
}

/** The first-letters shortcut at the end of a row (user-requested 2027-01-02). */
export function RowCode({ code }: { code?: string }) {
  return code ? <span className="lib-code">{code}</span> : null;
}

export function SearchResults({ lang, hits, query }: { lang: Lang; hits: Hit[]; query: string }) {
  const tl = lang === "te" ? "te" : undefined;
  const n = hits.length;
  return (
    <section className="lib-group" aria-label={tx(lang, "ఫలితాలు", "Results")}>
      <p className="lib-head" role="status" lang={tl}>
        {n === 0 ? tx(lang, `“${query.trim()}” కు ఏదీ దొరకలేదు.`, `Nothing found for “${query.trim()}”.`) : tx(lang, `${n} ${n === 1 ? "ఫలితం" : "ఫలితాలు"}`, `${n} ${n === 1 ? "result" : "results"}`)}
      </p>
      {n === 0 && (
        <p className="hint lib-none" lang={tl}>
          {tx(lang, "పేరులోని ఒక పదం లేదా పాఠంలోని ఒక పంక్తి ప్రయత్నించండి.", "Try one word of the name, or a line you remember.")}
        </p>
      )}
      {n > 0 && (
        <ul className="lib-list">
          {hits.map((h) => {
            const line = h.line && excerpt(h.line.text, h.line.marks);
            return (
              <li key={`${h.group.id}/${h.row.id}`}>
                <a className="lib-row" href={hitHref(h)}>
                  <span className="lib-title" lang={tl}>
                    <RowNumber n={h.row.number} mark={h.numberMark} />
                    <Marked text={h.row.title} marks={h.titleMarks} />
                  </span>
                  {line && (
                    <span className="lib-line" lang={lang === "te" ? "te" : "sa-Latn"}>
                      <Marked text={line.text} marks={line.marks} />
                    </span>
                  )}
                  <span className="lib-meta" lang={tl}>
                    {GROUP_TITLES[h.group.id][lang]}
                  </span>
                  <RowCode code={h.row.code} />
                  <span className="chev" aria-hidden="true">
                    ›
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** What was opened lately, under the tapped, still empty search box. */
export function RecentList({ lang, hits }: { lang: Lang; hits: Hit[] }) {
  const tl = lang === "te" ? "te" : undefined;
  return (
    <section className="lib-group" aria-labelledby="lib-recent">
      <h2 className="lib-head" id="lib-recent" lang={tl}>
        {tx(lang, "ఇటీవల తెరిచినవి", "Recently opened")}
      </h2>
      <ul className="lib-list">
        {hits.map((h) => (
          <li key={h.row.id}>
            <a className="lib-row" href={hitHref(h)}>
              <span className="lib-title" lang={tl}>
                <RowNumber n={h.row.number} />
                {h.row.title}
              </span>
              <span className="lib-meta" lang={tl}>
                {GROUP_TITLES[h.group.id][lang]}
              </span>
              <RowCode code={h.row.code} />
              <span className="chev" aria-hidden="true">
                ›
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
