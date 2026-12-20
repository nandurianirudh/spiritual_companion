import type { Lang, Length, Purpose } from "../api/client";
import { AchamanamGuide } from "../guide/AchamanamGuide";
import { PranayamamGuide } from "../guide/PranayamamGuide";
import { PatraSetup } from "../patra/PatraSetup";
import { PravaraView } from "./PravaraView";
import { SankalpamStep } from "./SankalpamStep";
import { ShuddhiView } from "./ShuddhiView";
import { WakingStep } from "./WakingStep";
import { DharanaCard } from "../yajnopavita/DharanaCard";
import { GayatriCard } from "../yajnopavita/GayatriCard";
import { RemoveOldCard } from "../yajnopavita/RemoveOldCard";

export const STEP_TITLES: Record<string, { en: string; te: string }> = {
  patra: { en: "Vessel setup", te: "పాత్రల అమరిక" },
  shuddhi: { en: "Shuddhi", te: "శుద్ధి" },
  waking: { en: "Waking the Lord", te: "మేల్కొలుపు" },
  achamanam: { en: "Achamanam", te: "ఆచమనం" },
  pranayamam: { en: "Pranayamam", te: "ప్రాణాయామం" },
  sankalpam: { en: "Sankalpam", te: "సంకల్పం" },
  pravara: { en: "Pravara", te: "ప్రవర" },
  dharana: { en: "Dharana", te: "ధారణం" },
  gayatri: { en: "Gayatri ×11", te: "గాయత్రీ ×11" },
  remove_old: { en: "Old thread", te: "పాత యజ్ఞోపవీతం" },
};

export function StepView({
  step,
  lang,
  purpose,
  thread,
  threads = 1,
  length = "short",
  onReading,
  inFlow = false,
}: {
  step: string;
  lang: Lang;
  purpose: Purpose;
  /** Dharana flow: which thread this slot belongs to, and how many in all. */
  thread?: number;
  threads?: number;
  length?: Length;
  /** A recitation's full-screen reader is open (the flow turns swipe off). */
  onReading?: (reading: boolean) => void;
  /** Inside a practice flow (choices already made on "Before you begin"). */
  inFlow?: boolean;
}) {
  switch (step) {
    case "patra":
      return <PatraSetup lang={lang} choices={!inFlow} />;
    case "shuddhi":
      return <ShuddhiView lang={lang} />;
    case "waking":
      return <WakingStep lang={lang} length={length} onReading={onReading} />;
    case "achamanam":
      return <AchamanamGuide lang={lang} />;
    case "pranayamam":
      return <PranayamamGuide lang={lang} />;
    case "sankalpam":
      return <SankalpamStep purpose={purpose} lang={lang} />;
    case "pravara":
      return <PravaraView lang={lang} />;
    case "dharana":
      return <DharanaCard lang={lang} thread={thread ?? 1} threads={threads} />;
    case "gayatri":
      return <GayatriCard lang={lang} length={length} thread={thread} threads={threads} />;
    case "remove_old":
      return <RemoveOldCard lang={lang} />;
    default:
      return <p className="notice">{lang === "te" ? "ఈ విభాగం ఇంకా అందుబాటులో లేదు." : "This step isn't available in the app yet."}</p>;
  }
}
