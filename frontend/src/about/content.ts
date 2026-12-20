/**
 * About page and first-visit intro wording (user-approved drafts v4/v5, 2026-12-09).
 * Every word is the user's or approved by them; change it only with their say-so.
 * The Telugu side is fully in Telugu script, names included.
 */
import type { Lang } from "../api/client";

export const LINKEDIN = "https://www.linkedin.com/in/anirudh-nanduri";

/** Public credit (user decision 2026-12-19): Nanduri VPS Anirudh, also known as Anirudh Nanduri or Nanduri Anirudh. */
export const CREATOR: Record<Lang, string> = { te: "నండూరి వి. పి. ఎస్. అనిరుధ్", en: "Nanduri VPS Anirudh" };

import about from "../content/about.json";

type Section = { heading: string; paras?: string[]; list?: [string, string][] };

/**
 * The About page is about the app (user decision 2026-12-20): what it is, why it was made and how
 * to use it. "About the creator" moved to the FAQ under "Who is Nanduri VPS Anirudh?". The words
 * live in content/about.json so the search-friendly /about page is built from the same text.
 */
export const ABOUT = about as Record<Lang, { title: string; sections: Section[]; review: string; privacy: string; madeBy: string }>;

/** The first-visit line on Today (dismissed for good with ×). */
export const INTRO: Record<Lang, { lead: string; rest: string; more: string }> = {
  te: { lead: "మీ నిత్యానుష్ఠానం, దశలవారీగా.", rest: " ఈరోజు పంచాంగంతో మీ సంకల్పం సిద్ధంగా ఉంటుంది.", more: "మరింత" },
  en: { lead: "Your daily rites, step by step,", rest: " with today's Sankalpam filled in from the Telugu panchangam.", more: "More" },
};
