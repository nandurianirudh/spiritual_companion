import { useEffect, useState } from "react";
import { fetchTexts, type TextInfo } from "../api/client";
import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { SankalpamScreen } from "../sankalpam/SankalpamScreen";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { t } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { Loading } from "../ui/Loading";
import { useReconnects } from "../api/offline";

const ITEMS = ["patra", "shuddhi", "achamanam", "pranayamam", "sankalpam", "pravara"] as const;
const BLURBS: Record<(typeof ITEMS)[number], { en: string; te: string }> = {
  patra: { en: "Where to place the pooja vessels: 5 or 2 patras.", te: "పూజా పాత్రల అమరిక: 5 లేదా 2 పాత్రలు." },
  shuddhi: { en: "Purifying with Pundarikaksha's name before pooja.", te: "పూజకు ముందు ప్రోక్షణ." },
  achamanam: { en: "Sipping water with Vishnu's names, touching face and body.", te: "విష్ణు నామాలతో జలపానం, అంగస్పర్శ." },
  pranayamam: { en: "Breath control with the Gayatri.", te: "గాయత్రితో ప్రాణాయామం." },
  sankalpam: { en: "The resolve, for any date, time, place and purpose.", te: "ఏ తేదీ, సమయం, ప్రదేశానికైనా సంకల్పం." },
  pravara: { en: "Your lineage, from your gotra.", te: "మీ గోత్ర ప్రవర." },
};

export function LibraryScreen({ step }: { step?: string }) {
  const [profile] = useProfile();
  const { lang } = profile;
  const tl = lang === "te" ? "te" : undefined;
  useTitle(step && step in STEP_TITLES ? STEP_TITLES[step]![lang] : step === "sankalpam" ? null : t(lang, "library"));
  const [texts, setTexts] = useState<TextInfo[] | null | undefined>(undefined);
  const net = useReconnects();
  useEffect(() => {
    if (step) return;
    let live = true;
    fetchTexts(lang).then((x) => live && setTexts(x));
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
          <a className="back" href={href.library()} aria-label={t(lang, "library")}>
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

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow" lang={tl}>{t(lang, "library")}</p>
        <h1 lang={tl}>{lang === "te" ? "విభాగాలు, పాఠాలు" : "Steps and texts"}</h1>
        <p className="lede" lang={tl}>
          {lang === "te" ? "ప్రతి భాగం విడిగా, త్వరగా చూసుకోవడానికి." : "Each part on its own, for quick practice or lookup."}
        </p>
      </header>
      <h2 className="list-head" lang={tl}>
        {t(lang, "steps")}
      </h2>
      <ul className="practice-list">
        {ITEMS.map((s) => (
          <li key={s}>
            <a className="card practice-card" href={href.library(s)}>
              <span className="practice-title" lang={tl}>
                {STEP_TITLES[s]![lang]}
              </span>
              <span className="practice-meta" lang={tl}>
                {BLURBS[s][lang]}
              </span>
              <span className="chev" aria-hidden="true">
                ›
              </span>
            </a>
          </li>
        ))}
      </ul>
      <h2 className="list-head" lang={tl}>
        {t(lang, "texts")}
      </h2>
      {texts === undefined && (
        <Loading lang={lang} lines={2} />
      )}
      {texts === null && (
        <p className="notice" lang={tl}>
          {t(lang, "couldntLoad")}
        </p>
      )}
      {texts && (
        <ul className="practice-list">
          {texts.map((x) => (
            <li key={x.id}>
              <a className="card practice-card" href={href.libraryText(x.id)}>
                <span className="practice-title" lang={tl}>
                  {x.title}
                </span>
                <span className="practice-meta">
                  {x.source}
                  {x.has_short && ` · ${t(lang, "short")} / ${t(lang, "long")}`}
                </span>
                <span className="chev" aria-hidden="true">
                  ›
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
