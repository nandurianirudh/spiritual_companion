import { useEffect, useState } from "react";
import { fetchStepText, type Lang, type StepText } from "../api/client";

/** Plain text view of a fixed ritual text (replaced by guided cards in a later PR). */
export function FixedTextStep({ step, lang }: { step: StepText; lang: Lang }) {
  const [text, setText] = useState<string | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setText(undefined);
    fetchStepText(step, lang).then((t) => live && setText(t));
    return () => {
      live = false;
    };
  }, [step, lang, attempt]);

  if (text === undefined) return <div className="skeleton" aria-hidden="true"><span /><span /><span /><span /></div>;
  if (text === null)
    return (
      <p className="notice error" role="alert">
        Couldn't load this text.{" "}
        <button type="button" className="link" onClick={() => setAttempt((a) => a + 1)}>
          Try again
        </button>
      </p>
    );
  return (
    <div lang={lang === "te" ? "te" : "sa-Latn"} className={`verse verse-${lang} plain`}>
      {text}
    </div>
  );
}
