/**
 * Terms and Privacy (user-approved v2, 2026-12-20). Contact is LinkedIn only: no email anywhere.
 * The Telugu follows the approved English; where the two differ, the English text is the approved one.
 */
import type { Lang } from "../api/client";

import terms from "./terms.json";

type Block = { heading: string; paras?: string[]; list?: string[] };
type Doc = { title: string; short: string; blocks: Block[] };

/** The words live in terms.json so the search-friendly /terms page is built from the same text. */
export const TERMS_VERSION = terms.version as Record<Lang, string>;
export const TERMS = { en: terms.en, te: terms.te } as Record<Lang, Doc>;
