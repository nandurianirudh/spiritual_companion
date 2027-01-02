/**
 * As-you-type Library search (user request 2027-01-01). It runs on the device over the whole
 * index (`GET /v1/search-index`, one small download), so every keystroke answers at once, it
 * works offline, and nothing typed is sent anywhere. Every word typed must match: in the title
 * (either script), the group name, or one and the same verse. A text's number (12) and the first
 * letters of its name (nkv) find it too. Best matches come first:
 * title, then the opening verse, then the rest; near-misses (a typo) come last.
 */
import type { SearchIndex } from "../api/client";
import { fold, foldQuery, initials, queryInitials, queryNumber, wholeLetters, type Folded } from "./fold";
import { GROUP_ALIASES, GROUP_TITLES, type Group, type Row } from "./groups";

export type Range = [number, number];
type Field = { text: string; f: Folded };
type Doc = { group: Group; row: Row; title: Field; otherTitle: Field | null; groupNames: Field[]; verses: Field[][] };

export type Hit = {
  group: Group;
  row: Row;
  titleMarks: Range[];
  /** How much of the row's number matched ("1" in 12). */
  numberMark?: number;
  /** The line that matched, when the title alone doesn't explain the result. `verse` counts from 1. */
  line?: { text: string; marks: Range[]; verse: number };
};

const field = (text: string): Field => ({ text, f: fold(text) });

/** The first-letters shortcut shown beside a name ("NKV"); none for one word, which has nothing to shorten. */
export function shortcut(englishName: string | undefined): string | undefined {
  const code = englishName ? initials(fold(englishName)) : "";
  return code.length > 1 ? code.toUpperCase() : undefined;
}

/** Folds everything once; searching then only compares strings. */
export function buildDocs(groups: Group[], index: SearchIndex | null, titles: Record<string, { te: string; en: string }>): Doc[] {
  const byId = new Map(index?.entries.map((e) => [e.id, e]));
  return groups.flatMap((group) =>
    group.rows.map((row) => {
      const entry = group.id === "blocks" ? undefined : byId.get(row.id);
      const both = entry?.titles ?? (group.id === "blocks" ? titles[row.id] : undefined);
      const other = both && Object.values(both).find((x) => x !== row.title);
      return {
        group,
        row: { ...row, code: shortcut(both?.en) },
        title: field(row.title),
        otherTitle: other ? field(other) : null,
        groupNames: [...Object.values(GROUP_TITLES[group.id]), ...(GROUP_ALIASES[group.id] ?? [])].map(field),
        verses: (entry?.verses ?? []).map((v) => v.map(field)),
      };
    }),
  );
}

type Found = { at: number; end: number; score: number };

/** Exact: at a word start (best at the very beginning), or inside a word from 3 letters. */
function exact(f: Folded, q: string): Found | null {
  let inside: Found | null = null;
  for (let at = f.key.indexOf(q); at >= 0; at = f.key.indexOf(q, at + 1)) {
    const end = at + q.length;
    if (f.starts.has(at)) {
      const whole = end === f.key.length || f.starts.has(end);
      return { at, end, score: (at === 0 ? 1 : 0.9) + (whole ? 0.1 : 0) };
    }
    if (q.length >= 3) inside ??= { at, end, score: 0.6 };
  }
  return inside;
}

/** How many wrong, missing or extra letters a word may have. */
const slack = (q: string) => (q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0);

/** Near: starts at a word, at most `slack` edits (longer queries may also start inside a word). */
function near(f: Folded, q: string): Found | null {
  const max = slack(q);
  if (!max) return null;
  const n = f.key.length;
  // Edit distance with a free start and end; `from` carries where the best match began.
  let cost = new Array<number>(n + 1);
  let from = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) {
    cost[j] = f.starts.has(j) || q.length >= 6 ? 0 : max + 1;
    from[j] = j;
  }
  for (let i = 1; i <= q.length; i++) {
    const c = new Array<number>(n + 1);
    const s = new Array<number>(n + 1);
    c[0] = cost[0]! + 1;
    s[0] = 0;
    for (let j = 1; j <= n; j++) {
      c[j] = cost[j - 1]! + (f.key[j - 1] === q[i - 1] ? 0 : 1);
      s[j] = from[j - 1]!;
      if (cost[j]! + 1 < c[j]!) [c[j], s[j]] = [cost[j]! + 1, from[j]!];
      if (c[j - 1]! + 1 < c[j]!) [c[j], s[j]] = [c[j - 1]! + 1, s[j - 1]!];
    }
    cost = c;
    from = s;
  }
  let best: Found | null = null;
  for (let j = 1; j <= n; j++) {
    if (cost[j]! > max) continue;
    // A slip on the very first letter is rare, so those matches rank lower, as do mid-word ones.
    const at = from[j]!;
    const score = 0.35 - 0.1 * cost[j]! - (f.key[at] === q[0] ? 0 : 0.05) - (f.starts.has(at) ? 0 : 0.05);
    if (!best || score > best.score) best = { at, end: j, score };
  }
  return best;
}

function find(x: Field, alts: string[], fuzzy: boolean): Found | null {
  let best: Found | null = null;
  for (const q of alts) {
    const r = exact(x.f, q) ?? (fuzzy ? near(x.f, q) : null);
    if (r && (!best || r.score > best.score)) best = r;
  }
  return best;
}

function marks(x: Field, found: (Found | null)[]): Range[] {
  const ranges = found
    .filter((r): r is Found => !!r && r.end > r.at)
    .map((r) => wholeLetters(x.text, x.f.from[r.at]!, x.f.to[r.end - 1]!))
    .sort((a, b) => a[0] - b[0]);
  const out: Range[] = [];
  for (const r of ranges) {
    const last = out.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([...r]);
  }
  return out;
}

const WEIGHT = { title: 100, opening: 40, verse: 25, group: 15 };

function match(d: Doc, query: string[][], fuzzyVerses: boolean): { hit: Hit; score: number } | null {
  const short = query.reduce((n, q) => n + q[0]!.length, 0);
  const inTitle = query.map((q) => find(d.title, q, true));
  const inOther = query.map((q) => (d.otherTitle ? find(d.otherTitle, q, true) : null));
  const inGroup = query.map((q) => (short < 3 ? null : d.groupNames.map((g) => find(g, q, false)).find((r) => r && r.score >= 0.9) ?? null));
  const head = query.map((_, i) => Math.max((inTitle[i]?.score ?? 0) * WEIGHT.title, (inOther[i]?.score ?? 0) * WEIGHT.title, inGroup[i] ? WEIGHT.group : 0));
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const titleOnly = { group: d.group, row: d.row, titleMarks: marks(d.title, inTitle) };
  const strong = query.every((_, i) => (inTitle[i]?.score ?? 0) >= 0.6 || (inOther[i]?.score ?? 0) >= 0.6);
  let best: { hit: Hit; score: number } | null = head.every((s) => s > 0) ? { hit: titleOnly, score: sum(head) } : null;
  if (strong) return best;

  // One letter would match nearly every line: only titles then; two letters also the opening verse.
  const verses = short < 2 ? [] : short < 3 ? d.verses.slice(0, 1) : d.verses;
  verses.forEach((lines, v) => {
    const found = lines.map((ln) => query.map((q) => find(ln, q, fuzzyVerses)));
    const perWord = query.map((_, i) => Math.max(...found.map((l) => l[i]?.score ?? 0)) * (v === 0 ? WEIGHT.opening : WEIGHT.verse));
    if (!perWord.some((s) => s > 0) || !query.every((_, i) => head[i]! > 0 || perWord[i]! > 0)) return;
    const score = sum(query.map((_, i) => Math.max(head[i]!, perWord[i]!)));
    if (best && score <= best.score) return;
    const lineScore = found.map((l) => sum(l.map((r) => r?.score ?? 0)));
    const top = lineScore.indexOf(Math.max(...lineScore));
    best = { score, hit: { ...titleOnly, line: { text: lines[top]!.text, marks: marks(lines[top]!, found[top]!), verse: v + 1 } } };
  });
  return best;
}

/** "nkv" finds Nārāyaṇa kr̥ṣṇa vāmana; "nk" too, lower. A leading Śrī may be left out. */
function byInitials(d: Doc, q: string): { hit: Hit; score: number } | null {
  let best: { hit: Hit; score: number } | null = null;
  for (const x of [d.title, d.otherTitle]) {
    if (!x) continue;
    const all = initials(x.f);
    const starts = [...x.f.starts];
    for (const skip of x.f.key.startsWith("sri") && starts[1] === 3 ? [0, 1] : [0]) {
      const code = all.slice(skip);
      if (code.length < 2 || !code.startsWith(q)) continue;
      const score = code === q ? 95 : 55;
      if (best && best.score >= score) continue;
      const found = starts.slice(skip, skip + q.length).map((at) => ({ at, end: at + 1, score: 1 }));
      best = { score, hit: { group: d.group, row: d.row, titleMarks: x === d.title ? marks(x, found) : [] } };
    }
  }
  return best;
}

/** "12" finds number 12 first, then numbers that start with it (1 -> 1, 10, 11...). */
function byNumber(d: Doc, q: string): { hit: Hit; score: number } | null {
  const n = d.row.number === undefined ? "" : String(d.row.number);
  if (!n.startsWith(q)) return null;
  return { score: n === q ? 1000 : 500 - d.row.number!, hit: { group: d.group, row: d.row, titleMarks: [], numberMark: q.length } };
}

/** Best matches first; ties keep the Library's own order. Null for an empty query. */
export function search(docs: Doc[], query: string): Hit[] | null {
  const q = foldQuery(query);
  if (!q.length) return null;
  const num = queryNumber(query);
  const code = num ? null : queryInitials(query);
  const run = (fuzzyVerses: boolean) =>
    docs
      .map((d) =>
        [match(d, q, fuzzyVerses), num ? byNumber(d, num) : null, code ? byInitials(d, code) : null].reduce((a, b) => (b && (!a || b.score > a.score) ? b : a)),
      )
      .filter((r) => r !== null);
  let found = run(false);
  if (!found.length) found = run(true); // nothing exact anywhere: allow a typo inside the verses too
  return found.sort((a, b) => b.score - a.score).map((r) => r.hit);
}

/** A long line cut to start near its first match, so the match is always visible. */
export function excerpt(text: string, marks: Range[], lead = 18): { text: string; marks: Range[] } {
  const first = marks[0]?.[0] ?? 0;
  if (first <= lead) return { text, marks };
  const cut = text.lastIndexOf(" ", first - lead / 2);
  if (cut <= 0) return { text, marks };
  return { text: `…${text.slice(cut + 1)}`, marks: marks.map(([a, b]) => [a - cut, b - cut]) };
}
