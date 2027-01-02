/**
 * Library listing (user decision 2026-12-09): one group of building blocks, then the
 * recitations grouped by kind. Each row says which practices use it and, for pooja
 * recitations, the upachara where it is recited. Everything is read from the API
 * responses (practices, upacharas, texts); nothing here knows ritual content.
 */
import type { Lang, Practice, TextInfo, UpacharasResponse } from "../api/client";

/** The parts every practice is built from, in Library order. Each opens alone in the Library. */
export const BLOCKS = ["shuddhi", "achamanam", "pranayamam", "sankalpam", "pravara", "patra"] as const;
export type Block = (typeof BLOCKS)[number];

/** Practice steps the UI expands into several cards, and the blocks they contain. */
const EXPANDS_TO: Record<string, readonly string[]> = {
  sandhya: ["achamanam", "pranayamam", "pravara"],
  yajnopavita: ["achamanam"],
};

/** Short practice names for the row tags; unknown ids fall back to the practice title. */
const SHORT: Record<string, { te: string; en: string }> = {
  sandhyavandanam: { te: "సంధ్య", en: "Sandhya" },
  pooja: { te: "పూజ", en: "Pooja" },
  yajnopavita: { te: "యజ్ఞోపవీతం", en: "Yajnopavita" },
};

export type GroupId = "blocks" | "vedic" | "ashtottaram" | "shloka" | "prayer" | "dhyana" | "sankirtana";

export const GROUP_TITLES: Record<GroupId, { te: string; en: string }> = {
  blocks: { te: "మూల విధులు", en: "Building blocks" },
  vedic: { te: "వేద సూక్తాలు", en: "Vedic hymns" },
  ashtottaram: { te: "అష్టోత్తర శతనామావళులు", en: "Ashtottarams" },
  shloka: { te: "శ్లోకాలు", en: "Shlokas" },
  dhyana: { te: "ధ్యాన శ్లోకాలు", en: "Dhyana shlokas" },
  sankirtana: { te: "సంకీర్తనలు", en: "Sankirtanalu" },
  prayer: { te: "ప్రార్థనలు", en: "Prayers" },
};

/** Other names people search a group by (Songs was its own group until 2027-01-02). */
export const GROUP_ALIASES: Partial<Record<GroupId, string[]>> = { sankirtana: ["కీర్తనలు", "Songs"] };

export const BLOCKS_NOTE = { te: "ప్రతి కర్మలోని భాగాలు", en: "parts of every rite" };

export type Row = {
  /** Step id (blocks) or text id (recitations). */
  id: string;
  title: string;
  /** The text's fixed number, from the API (building blocks have none). */
  number?: number;
  /** First letters of its English-letter name ("NKV"), typed in the search to find it. */
  code?: string;
  /** Short names of the practices that use it. */
  tags: string[];
  /** Pooja recitations: where it is recited, e.g. "Snanam · Long". */
  where?: string;
};

export type Group = { id: GroupId; rows: Row[] };

const practiceTag = (p: Practice, lang: Lang) => SHORT[p.id]?.[lang] ?? p.title;

/** Which practices use a step, directly or inside an expanded step. */
export function practicesUsing(step: string, practices: Practice[], lang: Lang): string[] {
  return practices
    .filter((p) => p.steps.some((s) => s === step || EXPANDS_TO[s]?.includes(step)))
    .map((p) => practiceTag(p, lang));
}

/** Text id -> the upacharas that recite it ("Snanam", "Pushpam · Long"). */
export function recitedAt(ups: UpacharasResponse | null, lang: Lang): Map<string, string> {
  const at = new Map<string, string[]>();
  const long = lang === "te" ? "దీర్ఘం" : "Long";
  const add = (id: string, label: string) => at.set(id, [...(at.get(id) ?? []), label]);
  for (const u of ups?.upacharas ?? []) {
    for (const item of u.items) {
      const label = item.long_only ? `${u.title} · ${long}` : u.title;
      if (item.type === "text" && item.text_id) add(item.text_id, label);
      if (item.type === "ashtottaram") for (const a of ups?.ashtottarams ?? []) add(a.id, label);
    }
  }
  return new Map([...at].map(([id, labels]) => [id, [...new Set(labels)].join(", ")]));
}

/** The Library's groups, in order; empty groups are left out. */
export function libraryGroups(
  lang: Lang,
  blockTitles: Record<Block, string>,
  practices: Practice[],
  texts: TextInfo[] | null,
  ups: UpacharasResponse | null,
): Group[] {
  const blocks: Group = {
    id: "blocks",
    rows: BLOCKS.map((b) => ({ id: b, title: blockTitles[b], tags: practicesUsing(b, practices, lang) })),
  };
  const ashtottarams = new Set((ups?.ashtottarams ?? []).map((a) => a.id));
  const where = recitedAt(ups, lang);
  const reciting = practices.filter((p) => p.steps.includes("upacharas"));
  const kindOf = (x: TextInfo): GroupId =>
    x.kind === "vedic" ? "vedic" : x.kind === "song" || x.kind === "sankirtana" ? "sankirtana" : x.kind === "prayer" ? "prayer" : x.kind === "dhyana" ? "dhyana" : ashtottarams.has(x.id) ? "ashtottaram" : "shloka";
  const order: GroupId[] = ["vedic", "ashtottaram", "shloka", "dhyana", "prayer", "sankirtana"];
  const textGroups = order.map((id) => ({
    id,
    rows: (texts ?? [])
      .filter((x) => kindOf(x) === id)
      .map((x) => {
        const at = where.get(x.id);
        return { id: x.id, number: x.number, title: x.title, tags: at ? reciting.map((p) => practiceTag(p, lang)) : [], where: at };
      }),
  }));
  return [blocks, ...textGroups].filter((g) => g.rows.length > 0);
}
