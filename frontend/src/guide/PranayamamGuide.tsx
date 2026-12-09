import { useState } from "react";
import type { Lang } from "../api/client";
import { BodyDiagram, type BodyPart } from "./BodyDiagram";
import { BreathCard } from "./BreathCard";
import { Deck } from "./Deck";
import { HandPose } from "./HandPose";
import { useGuide } from "./useGuide";

const TOUCH_EN: Record<string, string> = { head: "Touch the head", nose: "Touch the nose", heart: "Touch the heart", seat: "Touch the seat" };
const TOUCH_TE: Record<string, string> = { head: "శిరస్సును స్పృశిస్తూ", nose: "నాసికను స్పృశిస్తూ", heart: "హృదయమును స్పృశిస్తూ", seat: "ఆసనమును స్పృశిస్తూ" };

/** `breathOnly`: skip the viniyoga cards (Sandhyavandanam says its own viniyoga before the japa pranayamams). */
export function PranayamamGuide({ lang, breathOnly = false }: { lang: Lang; breathOnly?: boolean }) {
  const { data, retry } = useGuide("pranayamam", lang);
  const [index, setIndex] = useState(0);

  if (data === undefined) return <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>;
  if (data === null || !data.steps)
    return (
      <p className="notice error" role="alert">
        Couldn't load Pranayamam.{" "}
        <button type="button" className="link" onClick={retry}>
          Try again
        </button>
      </p>
    );

  const { mudra, phases } = data.steps;
  const viniyoga = breathOnly ? [] : data.steps.viniyoga;
  const count = viniyoga.length + 2;
  const i = Math.min(index, count - 1);
  const tlang = lang === "te" ? "te" : undefined;

  let card;
  if (i < viniyoga.length) {
    const v = viniyoga[i]!;
    card = (
      <>
        <p className="step-kind">Viniyoga · line {i + 1} of {viniyoga.length}</p>
        <p className={`mantra verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
          {v.mantra}
        </p>
        <p className="instruction" lang={tlang}>
          {v.body_part ? (lang === "te" ? TOUCH_TE[v.body_part] : TOUCH_EN[v.body_part]) : lang === "te" ? "" : "No touch"}
        </p>
        <div className="guide-art">
          <BodyDiagram part={(v.body_part as BodyPart | null) ?? null} label={v.body_part ?? "No touch"} />
        </div>
      </>
    );
  } else if (i === viniyoga.length) {
    card = (
      <>
        <p className="step-kind">Hand position</p>
        <p className="instruction" lang={tlang}>
          {mudra}
        </p>
        <div className="guide-art single">
          <HandPose fingers="nasika" lang={lang} />
        </div>
      </>
    );
  } else {
    card = (
      <>
        <p className="step-kind">Breath · one round</p>
        <BreathCard phases={phases} lang={lang} />
      </>
    );
  }

  return (
    <Deck count={count} index={i} onIndex={setIndex} label="Pranayamam steps">
      {card}
    </Deck>
  );
}
