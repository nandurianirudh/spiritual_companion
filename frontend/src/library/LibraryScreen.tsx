import { useState } from "react";
import type { Lang } from "../api/client";
import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { SankalpamScreen } from "../sankalpam/SankalpamScreen";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { LangToggle } from "../ui/LangToggle";

const ITEMS = ["achamanam", "pranayamam", "sankalpam", "pravara"] as const;
const BLURBS: Record<(typeof ITEMS)[number], string> = {
  achamanam: "Sipping water with Vishnu's names, touching face and body.",
  pranayamam: "Breath control with the Gayatri.",
  sankalpam: "The resolve, for any date, time, place and purpose.",
  pravara: "Your lineage, from your gotra.",
};

export function LibraryScreen({ step }: { step?: string }) {
  const [profile] = useProfile();
  const [lang, setLang] = useState<Lang>(profile.lang);

  if (step === "sankalpam") return <SankalpamScreen />;

  if (step && step in STEP_TITLES) {
    const t = STEP_TITLES[step]!;
    return (
      <main className="screen flow">
        <header className="flow-head">
          <a className="back" href={href.library()} aria-label="Back to Library">‹</a>
          <div>
            <p className="eyebrow">Library</p>
            <h1 className="flow-title">
              {t.en} <span lang="te">{t.te}</span>
            </h1>
          </div>
        </header>
        <section className="card result">
          <div className="result-head">
            <span />
            <LangToggle lang={lang} onChange={setLang} />
          </div>
          <StepView step={step} lang={lang} purpose="sandhya_pratah" />
        </section>
      </main>
    );
  }

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow">Library</p>
        <h1>
          Every step <span lang="te">విభాగాలు</span>
        </h1>
        <p className="lede">Each part on its own, for quick practice or lookup.</p>
      </header>
      <ul className="practice-list">
        {ITEMS.map((s) => (
          <li key={s}>
            <a className="card practice-card" href={href.library(s)}>
              <span className="practice-title">
                {STEP_TITLES[s]!.en} <span lang="te" className="te-sub">{STEP_TITLES[s]!.te}</span>
              </span>
              <span className="practice-meta">{BLURBS[s]}</span>
              <span className="chev" aria-hidden="true">›</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
