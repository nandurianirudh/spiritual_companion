import type { Lang, Purpose } from "../api/client";
import { AchamanamGuide } from "../guide/AchamanamGuide";
import { PranayamamGuide } from "../guide/PranayamamGuide";
import { PatraSetup } from "../patra/PatraSetup";
import { PravaraView } from "./PravaraView";
import { SankalpamStep } from "./SankalpamStep";
import { ShuddhiView } from "./ShuddhiView";

export const STEP_TITLES: Record<string, { en: string; te: string }> = {
  patra: { en: "Vessel setup", te: "పాత్రల అమరిక" },
  shuddhi: { en: "Shuddhi", te: "శుద్ధి" },
  achamanam: { en: "Achamanam", te: "ఆచమనం" },
  pranayamam: { en: "Pranayamam", te: "ప్రాణాయామం" },
  sankalpam: { en: "Sankalpam", te: "సంకల్పం" },
  pravara: { en: "Pravara", te: "ప్రవర" },
};

export function StepView({ step, lang, purpose }: { step: string; lang: Lang; purpose: Purpose }) {
  switch (step) {
    case "patra":
      return <PatraSetup lang={lang} />;
    case "shuddhi":
      return <ShuddhiView lang={lang} />;
    case "achamanam":
      return <AchamanamGuide lang={lang} />;
    case "pranayamam":
      return <PranayamamGuide lang={lang} />;
    case "sankalpam":
      return <SankalpamStep purpose={purpose} lang={lang} />;
    case "pravara":
      return <PravaraView lang={lang} />;
    default:
      return <p className="notice">{lang === "te" ? "ఈ విభాగం ఇంకా అందుబాటులో లేదు." : "This step isn't available in the app yet."}</p>;
  }
}
