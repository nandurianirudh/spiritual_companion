import { useState } from "react";
import type { Lang } from "../api/client";
import { BodyDiagram, type BodyPart } from "./BodyDiagram";
import { Deck } from "./Deck";
import { HandPose, type Fingers } from "./HandPose";
import { useGuide } from "./useGuide";

export function AchamanamGuide({ lang }: { lang: Lang }) {
  const { data, retry } = useGuide("achamanam", lang);
  const [index, setIndex] = useState(0);

  if (data === undefined) return <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>;
  if (data === null)
    return (
      <p className="notice error" role="alert">
        Couldn't load Achamanam.{" "}
        <button type="button" className="link" onClick={retry}>
          Try again
        </button>
      </p>
    );

  const steps = data.steps ?? [];
  const s = steps[Math.min(index, steps.length - 1)];
  if (!s) return null;
  const sipNo = steps.slice(0, index + 1).filter((x) => x.kind === "sip").length;

  return (
    <Deck count={steps.length} index={index} onIndex={setIndex} label="Achamanam steps">
      <p className="step-kind">{s.kind === "sip" ? `Sip ${sipNo} of 3` : "Touch"}</p>
      <p className={`mantra verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
        {s.mantra}
      </p>
      <p className="instruction" lang={lang === "te" ? "te" : undefined}>
        {s.instruction}
      </p>
      <div className="guide-art">
        <BodyDiagram part={s.body_part as BodyPart} side={s.side} label={s.instruction} />
        <HandPose fingers={s.fingers as Fingers} lang={lang} />
      </div>
    </Deck>
  );
}
