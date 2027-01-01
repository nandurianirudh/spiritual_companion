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
export function LibrarySearch({ lang, query, onQuery, firstHit }: { lang: Lang; query: string; onQuery: (q: string) => void; firstHit?: Hit }) {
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
