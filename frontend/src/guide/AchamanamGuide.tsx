import { useState } from "react";
import type { Lang } from "../api/client";
import { BodyDiagram, type BodyPart } from "./BodyDiagram";
import { Deck } from "./Deck";
import { HandPose, type Fingers } from "./HandPose";
import { t, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { useGuide } from "./useGuide";

export function AchamanamGuide({ lang }: { lang: Lang }) {
  const { data, retry } = useGuide("achamanam", lang);
  const [index, setIndex] = useState(0);

  if (data === undefined) return <Loading lang={lang} lines={3} />;
  if (data === null)
    return (
      <p className="notice error" role="alert" lang={lang === "te" ? "te" : undefined}>
        {tx(lang, "ఆచమనం లోడ్ కాలేదు.", "Couldn't load Achamanam.")}{" "}
        <button type="button" className="link" onClick={retry}>
          {t(lang, "retry")}
        </button>
      </p>
    );

  const steps = data.steps ?? [];
  const s = steps[Math.min(index, steps.length - 1)];
  if (!s) return null;
  const sipNo = steps.slice(0, index + 1).filter((x) => x.kind === "sip").length;

  return (
    <Deck count={steps.length} index={index} onIndex={setIndex} label={tx(lang, "ఆచమన క్రమం", "Achamanam steps")}>
      <p className="step-kind" lang={lang === "te" ? "te" : undefined}>{s.kind === "sip" ? tx(lang, `ఆచమనం ${sipNo} / 3`, `Sip ${sipNo} of 3`) : tx(lang, "స్పర్శ", "Touch")}</p>
      <p className={`mantra verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
        {s.mantra}
      </p>
      <p className="instruction" lang={lang === "te" ? "te" : undefined}>
        {s.instruction}
      </p>
      <div className="guide-art">
        <BodyDiagram part={s.body_part as BodyPart} side={s.side} label={s.instruction} lang={lang} />
        <HandPose fingers={s.fingers as Fingers} lang={lang} />
      </div>
    </Deck>
  );
}
