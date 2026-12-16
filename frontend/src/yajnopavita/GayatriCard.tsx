import { useState } from "react";
import { fetchGayatri, type Lang, type Length } from "../api/client";
import { glue } from "../pooja/flow";
import { t } from "../ui/i18n";
import { TouchLines } from "./TouchLines";
import { useLangData } from "./useData";
import { Loading } from "../ui/Loading";

/** Ring that fills as you tap once per recitation. */
export function JapaCounter({ total, lang, hint }: { total: number; lang: Lang; hint?: string }) {
  const [n, setN] = useState(0);
  const r = 64;
  const c = 2 * Math.PI * r;
  const done = n >= total;
  return (
    <div className="japa" data-noswipe="">
      <button
        type="button"
        className={`japa-ring ${done ? "done" : ""}`}
        onClick={() => setN((x) => Math.min(x + 1, total))}
        aria-label={`${n} / ${total}`}
      >
        <svg viewBox="0 0 150 150" aria-hidden="true">
          <circle cx="75" cy="75" r={r} className="japa-track" />
          <circle
            cx="75"
            cy="75"
            r={r}
            className="japa-fill"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - n / total)}
            transform="rotate(-90 75 75)"
          />
          <text x="75" y="84" textAnchor="middle" className="japa-n">
            {done ? "✓" : n}
          </text>
          <text x="75" y="106" textAnchor="middle" className="japa-of">
            / {total}
          </text>
        </svg>
      </button>
      <p className="hint" lang={lang === "te" ? "te" : undefined}>
        {hint ?? t(lang, "tapEach")}
        {n > 0 && (
          <>
            {" · "}
            <button type="button" className="link" onClick={() => setN(0)}>
              {t(lang, "reset")}
            </button>
          </>
        )}
      </p>
    </div>
  );
}

/** Gayatri after a thread: Short = mantra ×11; Long adds the book's avahana touches and సంపూర్ణమ్. */
export function GayatriCard({ lang, length, thread, threads }: { lang: Lang; length: Length; thread?: number; threads?: number }) {
  const g = useLangData(lang, fetchGayatri);
  if (!g)
    return (
      <Loading lang={lang} lines={2} />
    );
  const tl = lang === "te" ? "te" : undefined;
  const vl = lang === "te" ? "te" : "sa-Latn";
  const long = length === "long";
  return (
    <div className="dharana" lang={tl}>
      <div className="row-between">
        <span className="up-num">{thread && threads ? `${t(lang, "threadN")} ${thread} / ${threads}` : ""}</span>
        <span className="book-tag">p.15-16</span>
      </div>
      {long && (
        <div className="aside">
          <p className="label">{t(lang, "gayatriAvahana")}</p>
          <p className="instruction">{g.avahana_instruction}</p>
          <TouchLines lines={g.avahana} lang={lang} />
        </div>
      )}
      <p className="instruction">{g.japa_instruction}</p>
      <p className={`offer-line verse-${lang}`} lang={vl}>
        {g.mantra.map((m, i) => (
          <span key={i}>
            <mark>{glue(m)}</mark>
            {i < g.mantra.length - 1 && <br />}
          </span>
        ))}
      </p>
      <JapaCounter key={`${thread}`} total={g.count} lang={lang} />
      {long && (
        <div className="aside">
          <p className="instruction">{g.sampurnam_instruction}</p>
          <p className={`verse verse-${lang}`} lang={vl}>
            {glue(g.sampurnam)}
          </p>
        </div>
      )}
    </div>
  );
}
