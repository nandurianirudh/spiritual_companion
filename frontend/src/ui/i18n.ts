/** UI labels in both scripts. తె shows the whole UI in Telugu (user-approved labels). */
import type { Lang } from "../api/client";

const L = {
  home: { te: "హోమ్", en: "Home" },
  today: { te: "ఈరోజు", en: "Today" },
  library: { te: "గ్రంథాలయం", en: "Library" },
  profile: { te: "వివరాలు", en: "Profile" },
  back: { te: "వెనుకకు", en: "Back" },
  next: { te: "తరువాత", en: "Next" },
  done: { te: "ముగించు", en: "Done" },
  begin: { te: "ప్రారంభించు", en: "Begin" },
  prep: { te: "సిద్ధత", en: "Preparation" },
  upacharas: { te: "ఉపచారాలు", en: "Upacharas" },
  upachara: { te: "ఉపచారం", en: "Upachara" },
  short: { te: "సంక్షిప్త", en: "Short" },
  long: { te: "పూర్తి", en: "Long" },
  beforeBegin: { te: "ప్రారంభించే ముందు", en: "Before you begin" },
  mode: { te: "పాఠం నిడివి", en: "Recitation length" },
  modeHint: {
    te: "సంక్షిప్తం: మంగళం 12 శ్లోకాలు, మంత్రపుష్పం రాజాధిరాజాయ నుండి. పూర్తి: లాలి, నారాయణోపనిషత్తు, అష్టోత్తరం కూడా.",
    en: "Short: 12 mangalam verses, mantrapushpam from rajadhirajaya. Long adds lali, Narayanopanishat and an ashtottaram.",
  },
  ashtottaram: { te: "పుష్ప పూజకు అష్టోత్తరం", en: "Ashtottaram for pushpa pooja" },
  ashtottaramHint: { te: "పూర్తి పాఠంలో మాత్రమే.", en: "Recited in Long mode only." },
  recited: { te: "ఇక్కడ పఠించేవి", en: "Recited here" },
  beginRecitation: { te: "పఠనం ప్రారంభించు", en: "Begin recitation" },
  prevVerse: { te: "వెనుకటి", en: "Prev" },
  nextVerse: { te: "తరువాతి", en: "Next" },
  finishRecitation: { te: "పఠనం పూర్తి", en: "Finish" },
  verse: { te: "శ్లోకం", en: "Verse" },
  of: { te: "/", en: "of" },
  longTag: { te: "పూర్తి", en: "Long" },
  couldntLoad: { te: "పాఠం లోడ్ కాలేదు.", en: "Couldn't load this text." },
  retry: { te: "మళ్ళీ ప్రయత్నించు", en: "Try again" },
  texts: { te: "పాఠాలు", en: "Texts" },
  steps: { te: "విభాగాలు", en: "Steps" },
  skip: { te: "దాటవేయి", en: "Skip" },
  nextText: { te: "తరువాతి పాఠం", en: "Next text" },
  keepAwake: { te: "పఠనంలో స్క్రీన్ ఆరిపోకుండా", en: "Keep screen on while reciting" },
  textSize: { te: "అక్షరాల పరిమాణం", en: "Text size" },
  finishAll: { te: "అన్నీ ముగించి ఉపచారానికి వెళ్ళు", en: "Finish all, back to the upachara" },
  closing: { te: "ముగింపు", en: "Closing" },
  light: { te: "లేత", en: "Light" },
  dark: { te: "ముదురు", en: "Dark" },
} as const;

export type LabelKey = keyof typeof L;

export function t(lang: Lang, key: LabelKey): string {
  return L[key][lang];
}

/** "3 / 16" in Telugu, "3 of 16" in English. */
export function countOf(lang: Lang, i: number, n: number): string {
  return lang === "te" ? `${i} / ${n}` : `${i} of ${n}`;
}
