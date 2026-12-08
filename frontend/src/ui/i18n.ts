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
  dharana: { te: "ధారణ", en: "Dharana" },
  threadsQ: { te: "ఎన్ని యజ్ఞోపవీతాలు?", en: "How many threads?" },
  threadsHint: { te: "పుస్తకం p.43 (ప్ర.14). వివరాలలో గుర్తుంచుకుంటాం.", en: "Book p.43 (Q14). Saved in your Profile." },
  order: { te: "క్రమం", en: "Order" },
  whenToChange: { te: "ఎప్పుడు మార్చాలి? (p.40-41, ప్ర.13)", en: "When to change it (p.40-41, Q13)" },
  threadN: { te: "యజ్ఞోపవీతం", en: "Thread" },
  holdIt: { te: "ఎలా పట్టుకోవాలి", en: "How to hold it" },
  holdAlt: {
    te: "కుడి చేయి పైకెత్తి కుడివైపు, అరచేయి పైకి, ముడి అరచేతి మీద; ఎడమ చేయి క్రిందుగా, అరచేయి క్రిందికి",
    en: "Right hand raised out to the right, palm up, knot on the palm; left hand lower, palm down",
  },
  hisRight: { te: "↑ ఆయన కుడి చేయి · అరచేయి పైకి", en: "↑ His right hand · palm up" },
  hisLeft: { te: "ఆయన ఎడమ చేయి · అరచేయి క్రిందికి ↑", en: "His left hand · palm down ↑" },
  howItSits: { te: "ఎలా ధరించాలి", en: "How it sits" },
  notInBook: { te: "పుస్తకంలో లేదు", en: "Not in the book" },
  tapEach: { te: "ప్రతి జపానికి ఒకసారి తట్టండి", en: "Tap once for each recitation" },
  reset: { te: "మళ్ళీ మొదటి నుండి", en: "Reset" },
  gayatriAvahana: { te: "గాయత్రీ ఆవాహన", en: "Gayatri avahana" },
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
  patraSetup: { te: "పాత్రల అమరిక", en: "Vessel setup" },
  patras: { te: "పాత్రలు", en: "Patras" },
  patrasHint: {
    te: "5 = పాద్య, అర్ఘ్య, ఆచమనీయ, స్నానీయ, శుద్ధోదక పాత్రలు + ప్రతిగ్రహ. 2 = పూజా జలం + ప్రతిగ్రహ.",
    en: "5 = padya, arghya, achamaniya, snaniya, shuddhodaka + pratigraha. 2 = pooja water + pratigraha.",
  },
  seating: { te: "మీరు కూర్చునే విధం", en: "Seating" },
  facingLord: { te: "స్వామికి ఎదురుగా", en: "facing the Lord" },
  lordOnLeft: { te: "స్వామి ఎడమవైపు", en: "Lord on your left" },
  yourAchamana: { te: "మీ ఆచమన పాత్ర", en: "your achamana patra" },
  replay: { te: "మళ్ళీ చూపు", en: "Replay" },
  rinseIn: { te: "ఉద్ధరిణిని శుద్ధోదకంలో కడగాలి", en: "rinse the uddharini in shuddhodakam" },
  toLord: { te: "స్వామికి అభిషేకం", en: "onto the Lord" },
  patraGuide: { te: "పాత్రల సూచన (కదలిక)", en: "Patra guide (animation)" },
  on: { te: "చూపు", en: "On" },
  off: { te: "వద్దు", en: "Off" },
  theertham: {
    te: "సమర్పించిన ప్రతి జలమూ ప్రతిగ్రహ పాత్రలో పోయాలి; పూజ తరువాత అదే తీర్థం.",
    en: "Pour every offering into the pratigraha; after the pooja that water is the theertham.",
  },
  patraSource: {
    te: "శ్రీవైష్ణవ తిరువారాధన క్రమం ఆధారంగా; పండితుల పరిశీలన కావాలి.",
    en: "From Sri Vaishnava thiruvaradhanam write-ups; pending priest review.",
  },
} as const;

export type LabelKey = keyof typeof L;

export function t(lang: Lang, key: LabelKey): string {
  return L[key][lang];
}

/** "3 / 16" in Telugu, "3 of 16" in English. */
export function countOf(lang: Lang, i: number, n: number): string {
  return lang === "te" ? `${i} / ${n}` : `${i} of ${n}`;
}
