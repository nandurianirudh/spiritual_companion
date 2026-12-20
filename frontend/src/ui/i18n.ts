/** UI labels in both scripts. తె shows the whole UI in Telugu (user-approved labels). */
import type { Lang } from "../api/client";

const L = {
  today: { te: "హోమ్", en: "Home" },
  library: { te: "గ్రంథాలయం", en: "Library" },
  profile: { te: "వివరాలు", en: "Profile" },
  you: { te: "మీరు", en: "You" },
  settings: { te: "అమరికలు", en: "Settings" },
  recitationLength: { te: "పాఠం నిడివి", en: "Recitation length" },
  back: { te: "వెనుకకు", en: "Back" },
  next: { te: "తరువాత", en: "Next" },
  done: { te: "ముగించు", en: "Done" },
  begin: { te: "ప్రారంభించు", en: "Begin" },
  prep: { te: "పూర్వాంగం", en: "Purvangam" },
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
  forReview: { te: "పుస్తకంలో లేదు · పరిశీలనకు", en: "Not in the book · for review" },
  stand: { te: "నిలబడి", en: "Stand" },
  sit: { te: "కూర్చుని", en: "Sit" },
  faceEast: { te: "తూర్పు వైపు", en: "Face east" },
  faceWest: { te: "పడమర వైపు", en: "Face west" },
  rounds: { te: "ప్రాణాయామాలు", en: "Rounds" },
  count: { te: "సంఖ్య", en: "Count" },
  book: { te: "పుస్తకం pp.9-25", en: "Book pp.9-25" },
  lateToggle: { te: "ముఖ్యకాలం దాటింది: చతుర్థార్ఘ్యం చేర్చు", en: "Main time has passed: add the chaturtha arghya" },
  gayatriPart: { te: "గాయత్రి", en: "Gayatri" },
  upasthanamPart: { te: "ఉపస్థానం", en: "Upasthanam" },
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
  sandhyaModeHint: {
    te: "సంక్షిప్తం: జపానికి ముందు 3 ప్రాణాయామాలు, అష్టాక్షరి 3 సార్లు. పూర్తి: 11 సార్లు.",
    en: "Short: 3 pranayamas before japa and the ashtakshari 3 times. Long: 11 of each.",
  },
  ashtottaram: { te: "పుష్ప పూజకు అష్టోత్తరం", en: "Ashtottaram for pushpa pooja" },
  ashtottaramHint: { te: "పూర్తి పాఠంలో మాత్రమే.", en: "Recited in Long mode only." },
  recited: { te: "ఇక్కడ పఠించేవి", en: "Recited here" },
  fullScreen: { te: "పూర్తి తెర", en: "Full screen" },
  shrink: { te: "కార్డులోకి", en: "Back to the card" },
  scrollToRead: { te: "స్క్రోల్ చేసి చదవండి", en: "Scroll to read" },
  upasthanamHymn: { te: "ఉపస్థాన మంత్రము", en: "Upasthāna mantra" },
  swipeHint: { te: "‹ స్వైప్ చేసి మారండి ›", en: "‹ Swipe to move ›" },
  prevVerse: { te: "వెనుకటి", en: "Prev" },
  nextVerse: { te: "తరువాతి", en: "Next" },
  startOver: { te: "మొదటి నుండి", en: "Start over" },
  startReadAlong: { te: "పఠనం ప్రారంభించు", en: "Start read-along" },
  fromVerse1: { te: "లేదా మొదటి శ్లోకం నుండి", en: "or start from verse 1" },
  finishRecitation: { te: "పఠనం పూర్తి", en: "Finish" },
  verse: { te: "శ్లోకం", en: "Verse" },
  of: { te: "/", en: "of" },
  longTag: { te: "పూర్తి", en: "Long" },
  couldntLoad: { te: "పాఠం లోడ్ కాలేదు.", en: "Couldn't load this text." },
  retry: { te: "మళ్ళీ ప్రయత్నించు", en: "Try again" },
  texts: { te: "పాఠాలు", en: "Texts" },
  skip: { te: "దాటవేయి", en: "Skip" },
  nextText: { te: "తరువాతి పాఠం", en: "Next text" },
  keepAwake: { te: "పఠనంలో స్క్రీన్ ఆరిపోకుండా", en: "Keep screen on while reciting" },
  textSize: { te: "అక్షరాల పరిమాణం", en: "Text size" },
  svaras: { te: "వేద స్వరాలు చూపు", en: "Show Vedic svara marks" },
  mainMenu: { te: "ప్రధాన మెను", en: "Main" },
  hideSvaras: { te: "వేద స్వరాలు", en: "Svara marks" },
  finishAll: { te: "అన్నీ ముగించి ఉపచారానికి వెళ్ళు", en: "Finish all, back to the upachara" },
  closing: { te: "ముగింపు", en: "Closing" },
  light: { te: "లేత", en: "Light" },
  dark: { te: "ముదురు", en: "Dark" },
  patraSetup: { te: "పాత్రల అమరిక", en: "Vessel setup" },
  patras: { te: "పాత్రలు", en: "Patras" },
  patrasHint: {
    te: "5 = అర్ఘ్య, పాద్య, ఆచమనీయ, స్నానీయ, శుద్ధోదక పాత్రలు + ప్రతిగ్రహ. 2 = పూజా జలం + ప్రతిగ్రహ.",
    en: "5 = arghya, padya, achamaniya, snaniya, shuddhodaka + pratigraha. 2 = pooja water + pratigraha.",
  },
  seating: { te: "మీరు కూర్చునే విధం", en: "Seating" },
  seatingHint: {
    te: "గ్రంథం ప్రకారం ఆరాధకులు స్వామికి కుడివైపున కూర్చుంటారు, అంటే స్వామి మీ ఎడమవైపు. పాత్రలు అవే చోట్ల ఉంటాయి; చిత్రం మీరు కూర్చున్న వైపు నుండి కనిపిస్తుంది. దీన్ని ఇక్కడ గానీ, మీరు ట్యాబ్‌లో గానీ మార్చవచ్చు.",
    en: "The book seats you at the Lord's right, so the Lord is on your left. The vessels stay where they are; the picture turns to match your seat. Change this here or in the You tab.",
  },
  facingLord: { te: "స్వామికి ఎదురుగా", en: "Facing the Lord" },
  lordOnLeft: { te: "స్వామి ఎడమవైపు", en: "Lord on your left" },
  yourAchamana: { te: "మీ ఆచమన పాత్ర", en: "your achamana patra" },
  replay: { te: "మళ్ళీ చూపు", en: "Replay" },
  rinseIn: { te: "ఉద్ధరిణిని శుద్ధోదకంలో కడగాలి", en: "rinse the uddharini in shuddhodakam" },
  toLord: { te: "స్వామికి అభిషేకం", en: "onto the Lord" },
  patraGuide: { te: "పాత్రల సూచన (కదలిక)", en: "Patra guide (animation)" },
  on: { te: "చూపు", en: "On" },
  off: { te: "వద్దు", en: "Off" },
  theertham: {
    te: "ప్రతిగ్రహం ఖాళీ పాత్ర: సమర్పించిన ప్రతి జలమూ ఇందులో పోయాలి. పూజ చివర మిగతా పాత్రలలో మిగిలిన జలం కూడా ఇందులో కలిపి, అదే తీర్థంగా అందరికీ ఇవ్వాలి.",
    en: "The pratigraha is an empty bowl: pour every offered water into it. At the end, add the water left in the other patras too, and give it all as the theertham.",
  },
  patraSource: {
    te: "తిరువారాధన క్రమం ఆధారంగా: అర్ఘ్యం 1, పాద్యం 2, ఆచమనీయం 3 ఉద్ధరిణులు; ప్రతి ఉపచారం తరువాత ఉద్ధరిణిని శుద్ధోదకంలో ఒకసారి కడగాలి. పండితుల పరిశీలన కావాలి.",
    en: "From the thiruvaradhanam kramam: arghya 1, padya 2, achamaniya 3 spoons; rinse the uddharini in shuddhodakam once after each offering. Pending priest review.",
  },
  // Errors (user decision 2026-12-09: non-technical, both scripts, never block a flow)
  rateLimited: { te: "చాలా అభ్యర్థనలు వచ్చాయి. ఒక నిమిషం తరువాత మళ్ళీ ప్రయత్నించండి.", en: "Too many requests. Try again in a minute." },
  unavailable: { te: "సర్వర్ అందుబాటులో లేదు. కొంచెం సేపటి తరువాత ప్రయత్నించండి.", en: "The service isn't reachable right now. Try again shortly." },
  noPanchangam: { te: "ఈరోజు పంచాంగం తీసుకురాలేకపోయాం.", en: "Couldn't fetch today's panchangam." },
  noPanchangamHint: {
    te: "మళ్ళీ ప్రయత్నించండి, లేదా ఖాళీలతో కొనసాగి తిథి మొదలైనవి మీరే చెప్పండి.",
    en: "Try again, or continue with blanks and say the tithi and the rest yourself.",
  },
  continueBlanks: { te: "ఖాళీలతో కొనసాగు", en: "Continue with blanks" },
  blanksNote: { te: "పంచాంగం లేకుండా: ____ చోట్ల మీరే చెప్పండి.", en: "Without the panchangam: fill each ____ yourself." },
  offline: { te: "ఆఫ్‌లైన్", en: "Offline" },
  offlineHint: { te: "ఈ పరికరంలో భద్రపరిచిన పాఠం చూపుతున్నాం.", en: "Showing the copy saved on this device." },
  offlineBundled: {
    te: "ఇంటర్నెట్ లేదు, అందుకే యాప్‌తో వచ్చిన పాఠం చూపుతున్నాం. ఇంటర్నెట్ రాగానే తాజాది వస్తుంది.",
    en: "You're offline, so this is the copy that came with the app. It updates when you're back online.",
  },
  badLat: { te: "అక్షాంశం -90 నుండి 90 మధ్య ఉండాలి.", en: "Latitude must be between -90 and 90." },
  badLng: { te: "రేఖాంశం -180 నుండి 180 మధ్య ఉండాలి.", en: "Longitude must be between -180 and 180." },
  badDate: { te: "1950 నుండి 2100 మధ్య సరైన తేదీ ఇవ్వండి.", en: "Pick a real date between 1950 and 2100." },
  badTime: { te: "సమయం గంటలు:నిమిషాలుగా ఇవ్వండి, ఉదా. 06:30.", en: "Enter the time as hours:minutes, for example 06:30." },
  badTz: { te: "ఈ ప్రదేశపు సమయ మండలం తెలియలేదు. మరో ప్రదేశం ఎంచుకోండి.", en: "This place's time zone isn't known. Pick another place." },
  badName: { te: "పేరు చాలా పొడవుగా ఉంది.", en: "That name is too long." },
  badGotra: { te: "ఈ గోత్రం జాబితాలో లేదు. వివరాలలో ఎంచుకోండి.", en: "That gotra isn't in the list. Pick one in Profile." },
  badInput: { te: "ఇచ్చిన వివరాలలో పొరపాటు ఉంది.", en: "Something in these details isn't right." },
  addNameGotra: { te: "ఖాళీలు నింపడానికి పేరు, గోత్రం", en: "Add your name and gotra in" },
  addNameGotraEnd: { te: "లో ఇవ్వండి.", en: "to fill the blanks." }, // joined without a space in Telugu: వివరాలలో
  addGotra: { te: "మీ ప్రవర కోసం గోత్రం", en: "Add your gotra in" },
  addGotraEnd: { te: "లో ఇవ్వండి.", en: "to see your pravara." }, // joined without a space in Telugu
  close: { te: "మూసివేయి", en: "Close" },
  stepList: { te: "అడుగులు", en: "Steps" },
  openSteps: { te: "అడుగుల జాబితా తెరువు", en: "Open the step list" },
  stepOf: { te: "అడుగు", en: "Step" },
  defaultPlace: { te: "ప్రదేశం ఇవ్వలేదు కాబట్టి హైదరాబాద్ ప్రకారం.", en: "No place given, so this is for Hyderabad." },
} as const;

export type LabelKey = keyof typeof L;

export function t(lang: Lang, key: LabelKey): string {
  return L[key][lang];
}

/** "3 / 16" in Telugu, "3 of 16" in English. */
export function countOf(lang: Lang, i: number, n: number): string {
  return lang === "te" ? `${i} / ${n}` : `${i} of ${n}`;
}

const PARAM_LABEL: Partial<Record<string, LabelKey>> = {
  lat: "badLat",
  lng: "badLng",
  date: "badDate",
  time: "badTime",
  tz: "badTz",
  name: "badName",
  gotra: "badGotra",
};

/** A failed API call in words for the user (no codes, no jargon). */
export function failureText(
  lang: Lang,
  f: { kind: "invalid"; param: string | null } | { kind: "rate_limited" } | { kind: "unavailable" },
): string {
  if (f.kind === "rate_limited") return t(lang, "rateLimited");
  if (f.kind === "unavailable") return t(lang, "unavailable");
  return t(lang, (f.param && PARAM_LABEL[f.param]) || "badInput");
}

/** One-off label in both scripts, for strings used in a single component. */
export function tx(lang: Lang, te: string, en: string): string {
  return lang === "te" ? te : en;
}

/** A book page reference: "p. 41" / "pp. 114-119" in English, "పుట 41" / "పుటలు 114-119" in Telugu. */
export function pagesLabel(lang: Lang, pages: string): string {
  const many = /[-–,]/.test(pages);
  return lang === "te" ? `${many ? "పుటలు" : "పుట"} ${pages}` : `${many ? "pp." : "p."} ${pages}`;
}

/** Every back button is named the same way (fix 16): "Back to Library" / "వెనుకకు: గ్రంథాలయం". */
export function backLabel(lang: Lang, where: "today" | "library" | "you"): string {
  const to = L[where][lang];
  return lang === "te" ? `వెనుకకు: ${to}` : `Back to ${to}`;
}
