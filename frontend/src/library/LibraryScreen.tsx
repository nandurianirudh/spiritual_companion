import { useEffect, useState } from "react";
import { fetchPractices, fetchTexts, fetchUpacharas, type Practice, type TextInfo, type UpacharasResponse } from "../api/client";
import { BLOCKS, BLOCKS_NOTE, GROUP_TITLES, libraryGroups, type Block, type Group } from "./groups";
import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { SankalpamScreen } from "../sankalpam/SankalpamScreen";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { backLabel, t } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { Loading } from "../ui/Loading";
import { useReconnects } from "../api/offline";

export function LibraryScreen({ step }: { step?: string }) {
  const [profile] = useProfile();
  const { lang } = profile;
  const tl = lang === "te" ? "te" : undefined;
  useTitle(step && step in STEP_TITLES ? STEP_TITLES[step]![lang] : step === "sankalpam" ? null : t(lang, "library"));
  const [texts, setTexts] = useState<TextInfo[] | null | undefined>(undefined);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [ups, setUps] = useState<UpacharasResponse | null>(null);
  const net = useReconnects();
  useEffect(() => {
    if (step) return;
    let live = true;
    fetchTexts(lang).then((x) => live && setTexts(x));
    fetchPractices(lang).then((x) => live && setPractices(x));
    fetchUpacharas(lang).then((x) => live && setUps(x));
    return () => {
      live = false;
    };
  }, [lang, step, net]);

  if (step === "sankalpam") return <SankalpamScreen />;

  if (step && step in STEP_TITLES) {
    const title = STEP_TITLES[step]!;
    return (
      <main className="screen flow">
        <header className="flow-head">
          <a className="back" href={href.library()} aria-label={backLabel(lang, "library")}>
            ‹
          </a>
          <div>
            <p className="eyebrow" lang={tl}>
              {t(lang, "library")}
            </p>
            <h1 className="flow-title" lang={tl}>
              {title[lang]}
            </h1>
          </div>
        </header>
        <section className="card result">
          <StepView step={step} lang={lang} purpose="sandhya_pratah" />
        </section>
      </main>
    );
  }

  const blockTitles = Object.fromEntries(BLOCKS.map((b) => [b, STEP_TITLES[b]![lang]])) as Record<Block, string>;
  const groups = libraryGroups(lang, blockTitles, practices, texts ?? null, ups);
  const href_ = (g: Group, id: string) => (g.id === "blocks" ? href.library(id) : href.libraryText(id));

  return (
    <main className="screen">
      <header className="hero">
        <h1 lang={tl}>{t(lang, "library")}</h1>
        <p className="lede" lang={tl}>
          {lang === "te" ? "ప్రతి భాగం, ప్రతి పాఠం విడిగా." : "Every part and recitation on its own."}
        </p>
      </header>
      <div className="lib-cols">
        {groups.map((g) => (
          <section key={g.id} className="lib-group" aria-labelledby={`lib-${g.id}`}>
            <h2 className="lib-head" id={`lib-${g.id}`} lang={tl}>
              <span>{GROUP_TITLES[g.id][lang]}</span>
              {g.id === "blocks" && <small>{BLOCKS_NOTE[lang]}</small>}
            </h2>
            <ul className="lib-list">
              {g.rows.map((r) => (
                <li key={r.id}>
                  <a className="lib-row" href={href_(g, r.id)}>
                    <span className="lib-title" lang={tl}>
                      {r.title}
                    </span>
                    {(r.tags.length > 0 || r.where) && (
                      <span className="lib-meta" lang={tl}>
                        {r.tags.map((tag) => (
                          <span key={tag} className="lib-tag">
                            {tag}
                          </span>
                        ))}
                        {r.where && <span>{r.where}</span>}
                      </span>
                    )}
                    <span className="chev" aria-hidden="true">
                      ›
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {texts === undefined && <Loading lang={lang} lines={2} />}
      {texts === null && (
        <p className="notice" lang={tl}>
          {t(lang, "couldntLoad")}
        </p>
      )}
    </main>
  );
}
