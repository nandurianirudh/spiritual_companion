import type { Lang, Purpose } from "../api/client";
import { AchamanamGuide } from "../guide/AchamanamGuide";
import { PranayamamGuide } from "../guide/PranayamamGuide";
import { PravaraView } from "./PravaraView";
import { SankalpamStep } from "./SankalpamStep";

export const STEP_TITLES: Record<string, { en: string; te: string }> = {
  achamanam: { en: "Achamanam", te: "ఆచమనం" },
  pranayamam: { en: "Pranayamam", te: "ప్రాణాయామం" },
  sankalpam: { en: "Sankalpam", te: "సంకల్పం" },
  pravara: { en: "Pravara", te: "ప్రవర" },
};

export function StepView({ step, lang, purpose }: { step: string; lang: Lang; purpose: Purpose }) {
  switch (step) {
    case "achamanam":
      return <AchamanamGuide lang={lang} />;
    case "pranayamam":
      return <PranayamamGuide lang={lang} />;
    case "sankalpam":
      return <SankalpamStep purpose={purpose} lang={lang} />;
    case "pravara":
      return <PravaraView lang={lang} />;
    default:
      return <p className="notice">This step isn't available in the app yet.</p>;
  }
}
