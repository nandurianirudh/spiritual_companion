import { useEffect, useState } from "react";
import { fetchPractices, type Lang, type Practice, type Purpose } from "../api/client";
import { href } from "../nav/route";
import { placeOf, useProfile } from "../profile/profile";
import { nowIn } from "../sankalpam/places";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { LangToggle } from "../ui/LangToggle";
import { PURPOSE_LABELS, sandhyaForTime } from "./sandhya";

export function PracticeFlow({ id }: { id: string }) {
  const [profile] = useProfile();
  const [lang, setLang] = useState<Lang>(profile.lang);
  const [practice, setPractice] = useState<Practice | null | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const [purpose, setPurpose] = useState<Purpose | null>(null);

  useEffect(() => {
    let live = true;
    fetchPractices(lang).then((list) => {
      if (!live) return;
      const p = list.find((x) => x.id === id) ?? null;
      setPractice(p);
      if (p && !purpose) {
        const purposes = p.purposes as Purpose[];
        const byClock = sandhyaForTime(nowIn(placeOf(profile).tz).time);
        setPurpose(purposes.includes(byClock) ? byClock : purposes[0]!);
      }
    });
    return () => {
      live = false;
    };
  }, [id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (practice === undefined) return <main className="screen"><div className="skeleton" aria-hidden="true"><span /><span /></div></main>;
  if (practice === null)
    return (
      <main className="screen">
        <p className="notice">This practice isn't available. <a href={href.today}>Back to Today</a></p>
      </main>
    );

  const steps = practice.steps;
  const step = steps[index]!;
  const title = STEP_TITLES[step] ?? { en: step, te: step };
  const last = index === steps.length - 1;
  const go = (i: number) => {
    setIndex(i);
    window.scrollTo(0, 0);
  };

  return (
    <main className="screen flow">
      <header className="flow-head">
        <a className="back" href={href.today} aria-label="Back to Today">‹</a>
        <div>
          <p className="eyebrow">{practice.title}</p>
          <h1 className="flow-title">
            {title.en} <span lang="te">{title.te}</span>
          </h1>
        </div>
      </header>

      <ol className="progress" aria-label={`Step ${index + 1} of ${steps.length}`}>
        {steps.map((s, i) => (
          <li key={s} className={i < index ? "done" : i === index ? "current" : undefined}>
            <button type="button" onClick={() => go(i)} aria-current={i === index ? "step" : undefined}>
              {STEP_TITLES[s]?.en ?? s}
            </button>
          </li>
        ))}
      </ol>

      <section className="card result">
        <div className="result-head">
          {practice.purposes.length > 1 && purpose ? (
            <select aria-label="Which sandhya" className="compact" value={purpose} onChange={(e) => setPurpose(e.target.value as Purpose)}>
              {(practice.purposes as Purpose[]).map((p) => (
                <option key={p} value={p}>
                  {PURPOSE_LABELS[p]}
                </option>
              ))}
            </select>
          ) : (
            <span />
          )}
          <LangToggle lang={lang} onChange={setLang} />
        </div>
        {purpose && <StepView step={step} lang={lang} purpose={purpose} />}
      </section>

      <div className="flow-nav">
        <button type="button" className="secondary" disabled={index === 0} onClick={() => go(index - 1)}>
          Back
        </button>
        {last ? (
          <a className="primary as-button" href={href.today}>
            Done
          </a>
        ) : (
          <button type="button" className="primary" onClick={() => go(index + 1)}>
            Next: {STEP_TITLES[steps[index + 1]!]?.en ?? steps[index + 1]}
          </button>
        )}
      </div>
    </main>
  );
}
