import faq from "./faq.json";

type L2 = { te: string; en: string };
export type FaqItem = { id: string; q: L2; a: L2; book?: number; page?: number | string; ours?: boolean; own?: { te: string[]; en: string[] }; link?: string };
export type FaqSection = { id: string; title: L2; note?: L2; items: FaqItem[] };

/** Built from the Sandhyavandanam book (JET, 2001) and the approved drafts; see documents/BACKLOG.md. */
export const FAQ = faq as { source: L2; aiNote: string; sections: FaqSection[] };
