import { fetchYajnopavita, type Lang } from "../api/client";
import { glue } from "../pooja/flow";
import { t } from "../ui/i18n";
import holdImg from "./hold.webp";
import { ViniyogaTouches } from "./ViniyogaTouches";
import { useLangData } from "./useData";
import { WearDiagram } from "./WearDiagram";

/** One thread: (2nd/3rd: its line), rishi/chandas/devata with touches, how to hold, mantra, how it sits. */
export function DharanaCard({ lang, thread, threads }: { lang: Lang; thread: number; threads: number }) {
  const d = useLangData(lang, fetchYajnopavita);
  if (!d)
    return (
      <div className="skeleton" aria-hidden="true">
        <span />
        <span />
      </div>
    );
  const tl = lang === "te" ? "te" : undefined;
  const vl = lang === "te" ? "te" : "sa-Latn";
  const line = d.thread_lines[String(thread)];
  return (
    <div className="dharana" lang={tl}>
      <div className="row-between">
        <span className="up-num">
          {t(lang, "threadN")} {thread} / {threads}
        </span>
        <span className="book-tag">p.39-45</span>
      </div>
      {line && (
        <div className="aside">
          <span className="not-in-book">{t(lang, "notInBook")}</span>
          <p className={`offer-line verse-${lang}`} lang={vl}>
            <mark>{glue(line)}</mark>
          </p>
        </div>
      )}
      <div className="aside">
        <p className="instruction">{d.viniyoga_instruction}</p>
        <ViniyogaTouches key={thread} lines={d.viniyoga} lang={lang} />
      </div>
      <div className="aside">
        <p className="label">{t(lang, "holdIt")}</p>
        <figure className="hold-fig">
          {/* User-made illustration (2026-12-08), front view: his right hand is on the picture's left. */}
          <img src={holdImg} alt={t(lang, "holdAlt")} width={640} height={640} loading="lazy" />
          <figcaption>
            <span className="hold-tag left">{t(lang, "hisRight")}</span>
            <span className="hold-tag right">{t(lang, "hisLeft")}</span>
          </figcaption>
        </figure>
        <ol className="plain-list">
          {d.hold.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ol>
      </div>
      <p className="instruction">{d.mantra_instruction}</p>
      <p className={`offer-line verse-${lang}`} lang={vl}>
        {d.mantra.map((m, i) => (
          <span key={i}>
            <mark>{glue(m)}</mark>
            {i < d.mantra.length - 1 && <br />}
          </span>
        ))}
      </p>
      <div className="wear">
        <WearDiagram te={lang === "te"} />
        <div>
          <p className="label">{t(lang, "howItSits")}</p>
          <ol className="plain-list">
            {d.wear.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
