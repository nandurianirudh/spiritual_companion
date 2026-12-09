/**
 * About page and first-visit intro wording (user-approved drafts v4/v5, 2026-12-09).
 * Every word is the user's or approved by them; change it only with their say-so.
 * The Telugu side is fully in Telugu script, names included.
 */
import type { Lang } from "../api/client";

export const LINKEDIN = "https://www.linkedin.com/in/anirudh-nanduri/";

export const CREATOR: Record<Lang, string> = { te: "నండూరి వి. పి. ఎస్. అనిరుధ్", en: "Nanduri V P S Anirudh" };

type Section = { heading: string; paras: string[] };

export const ABOUT: Record<Lang, { title: string; sections: Section[]; review: string; privacy: string }> = {
  te: {
    title: "ఈ యాప్ గురించి",
    sections: [
      { heading: "సారథి గురించి", paras: ["మన మూలాలకు దగ్గరగా ఉండాలనుకునే నేటి తరం కోసం సారథి. సంధ్యావందనం, యజ్ఞోపవీత ధారణ, షోడశోపచార పూజ వంటి నిత్యకర్మలకు సాధారణంగా ఎన్నో పుస్తకాలు, వాటిలో పేజీలు తిప్పడం తప్పదు.", "సారథి ప్రతి కర్మనూ క్రమంగా, ఒకే చోట, తెలుగులో లేదా ఇంగ్లీషులో చూపిస్తుంది. మీ సంకల్పం ఈరోజు పంచాంగంతో, మీ ప్రదేశానికి తగినట్లు సిద్ధంగా ఉంటుంది.", "సారథి అంటే రథాన్ని నడిపేవాడు. మీ నిత్యానుష్ఠానంలో ఈ యాప్ మీకు అలాంటి స్థిరమైన తోడుగా, అడుగడుగునా దారి చూపాలని మా ఆశ."] },
      { heading: "ఎందుకు చేశాను", paras: ["మన నిత్యకర్మలు నేర్చుకుని చేయాలనుకున్నప్పుడు నాకు దారి తెలియలేదు. పుస్తకాలు చాలా ఉన్నాయి, కొన్ని చదవడమే కష్టం, అన్నిటినీ కలిపి అర్థం చేసుకోవడం ఇంకా కష్టం. ఒక ట్రస్ట్ వారి వీడియోలతో విధానం కొంత అర్థమైంది, కానీ వీడియో వేగం దానిది, నాది కాదు. ఒక్క కర్మ కోసం పుస్తకంలో 12వ పేజీ నుండి 36, 74కి వెళ్ళి మళ్ళీ 13కి రావాల్సి వచ్చేది.", "ప్రతి కర్మనూ క్రమంగా, నా వేగంతో చూపించే ఒకే మార్గదర్శి కావాలనిపించింది. ఉద్యోగంలో రోజూ జెనరేటివ్ ఏఐ వాడుతున్నా, నా సొంత జీవితాన్ని మెరుగుపరిచే పనికి ఎప్పుడూ వాడలేదు. ఈ ఆలోచనపై ఒక నెల ఆలోచించి, తర్వాత నిర్మించడం మొదలుపెట్టాను. దాని ఫలితమే సారథి, ఇది ఇంకా ఎదుగుతూనే ఉంది.", "మీరూ ఇలాంటిది చేయాలనుకుంటే తప్పక చేయండి. సూచనలు లేదా సవరణలు ఉంటే నాకు తెలియజేయండి."] },
      { heading: "రూపకర్త గురించి", paras: ["నేను నండూరి వి. పి. ఎస్. అనిరుధ్. హైదరాబాద్‌లో పెరిగాను. రోజువారీ జీవితం, ఉద్యోగం మధ్య నా ఆచారాలను పాటించడానికి ప్రయత్నించే ఒక సాధారణ ఆధునిక హిందువును.", "వృత్తిరీత్యా ప్రొడక్ట్స్, ఏఐ కలిసే చోట పని చేస్తాను. బిట్స్ స్కూల్ ఆఫ్ మేనేజ్‌మెంట్ (బిట్సమ్) 2026 బ్యాచ్‌లో వాలెడిక్టోరియన్‌గా పట్టా పొందాను; అంతకు ముందు యాక్సెంచర్, బ్రిడ్జ్ఐ2ఐ సంస్థల్లో ఏఐ, అనలిటిక్స్ రంగంలో పనిచేశాను. టువర్డ్స్ డేటా సైన్స్‌తో సహా మీడియంలో డేటా సైన్స్‌పై వ్యాసాలు కూడా రాశాను.", "పని బయట ఫోటోగ్రఫీ, ప్రయాణాలు, వేద విజ్ఞానం, బైకింగ్ నాకు ఇష్టం."] },
    ],
    review: "పాఠాలు ఇంకా పండితుల పరిశీలనలో ఉన్నాయి. సందేహం ఉంటే మీ ఆచార్యులను అనుసరించండి.",
    privacy: "మీ పేరు, గోత్రం ఈ పరికరంలోనే ఉంటాయి; సంకల్పం తయారీకి తప్ప ఎక్కడికీ పంపబడవు.",
  },
  en: {
    title: "About",
    sections: [
      { heading: "About Saarathi", paras: ["Saarathi is for anyone today who wants to stay close to their roots. Daily rites like Sandhyavandanam, Yajnopavita dharana and Shodashopachara pooja usually mean carrying several books and flipping between them.", "Saarathi brings each rite into one guided flow, in order, in Telugu or English, with your Sankalpam filled in from today's panchangam for where you are.", "A saarathi is a charioteer. We hope this app is yours: a steady guide that helps you keep up your rituals, one step at a time."] },
      { heading: "Why I built it", paras: ["When I set out to learn our daily rituals, I felt lost. There were many books, some hard to read, and putting the pieces together was harder still. A few videos from a trust helped me see how it all flows, but a video keeps its own pace, not mine. And one practice meant flipping from page 12 to 36 to 74 and back to 13.", "I wanted one guide that takes me through each rite in order, at my own pace. I use GenAI every day at work but had never used it for something that made my own life better. So I thought about the idea for a month, then started building. Saarathi is the result, and it's still growing.", "If you'd like to build something similar, please do. And if you have suggestions or corrections, I'd love to hear from you."] },
      { heading: "About the creator", paras: ["I'm Nanduri V P S Anirudh. I grew up in Hyderabad, and I'm a typical modern Hindu: juggling everyday life and a job while trying to keep up my practices.", "By profession, I work where products meet AI. Before BITS School of Management (BITSoM), where I graduated as valedictorian of the Class of 2026, I worked in AI and analytics at Accenture and BRIDGEi2i. I've also written about data science on Medium, including in Towards Data Science.", "Away from work, I enjoy photography, travel, Vedic science and biking."] },
    ],
    review: "The texts are still awaiting a priest's review. When in doubt, follow your acharya.",
    privacy: "Your name and gotra stay on this device and are sent only to build your Sankalpam.",
  },
};

/** The first-visit line on Today (dismissed for good with ×). */
export const INTRO: Record<Lang, { lead: string; rest: string; more: string }> = {
  te: { lead: "మీ నిత్యానుష్ఠానం, దశలవారీగా.", rest: " ఈరోజు పంచాంగంతో మీ సంకల్పం సిద్ధంగా ఉంటుంది.", more: "మరింత" },
  en: { lead: "Your daily rites, step by step,", rest: " with today's Sankalpam filled in from the Telugu panchangam.", more: "More" },
};
