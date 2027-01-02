/**
 * One spelling for both scripts, so the Library search matches Telugu and English at once:
 * "శ్యామ", "śyāma", "shyama" and "Syaama" all fold to "syama". Deliberately forgiving: long and
 * short vowels, aspirates (kh/k), the three s sounds, retroflex and dental, doubled letters, and
 * ru/ri (kr̥ṣṇa, Krushna, Krishna) are the same. Every folded letter remembers where it came from,
 * so a match can be highlighted in the text as written.
 */
export type Folded = {
  /** Folded letters, words run together ("rama rama" -> "ramarama"). */
  key: string;
  /** Source range [from, to) of each folded letter. */
  from: number[];
  to: number[];
  /** Positions in `key` where a word starts. */
  starts: Set<number>;
};

const CONSONANTS: Record<string, string> = {
  క: "k", ఖ: "k", గ: "g", ఘ: "g", ఙ: "n", చ: "c", ఛ: "c", జ: "j", ఝ: "j", ఞ: "n",
  ట: "t", ఠ: "t", డ: "d", ఢ: "d", ణ: "n", త: "t", థ: "t", ద: "d", ధ: "d", న: "n",
  ప: "p", ఫ: "p", బ: "b", భ: "b", మ: "m", య: "y", ర: "r", ఱ: "r", ల: "l", ళ: "l",
  వ: "v", శ: "s", ష: "s", స: "s", హ: "h",
};
const VOWELS: Record<string, string> = {
  అ: "a", ఆ: "a", ఇ: "i", ఈ: "i", ఉ: "u", ఊ: "u", ఋ: "ri", ౠ: "ri", ఎ: "e", ఏ: "e", ఐ: "ai", ఒ: "o", ఓ: "o", ఔ: "au",
};
const SIGNS: Record<string, string> = {
  "ా": "a", "ి": "i", "ీ": "i", "ు": "u", "ూ": "u", "ృ": "ri", "ౄ": "ri", "ె": "e", "ే": "e", "ై": "ai", "ొ": "o", "ో": "o", "ౌ": "au",
};
const VIRAMA = "్";
const LATIN: Record<string, string> = { w: "v", f: "p", z: "j", q: "k", x: "ks" };
/** Signs and marks that belong to the letter before them (Telugu signs, svaras, Latin accents, joiners). */
const MARK = /[\u0300-\u036f\u0951\u0952\u0c00-\u0c03\u0c3e-\u0c56\u1cda\u200b-\u200d]/;
const VOWEL = /[aeiou]/;

type Unit = { c: string; from: number; to: number; word: boolean };

/** Letters as written, one Latin letter per unit, before the spelling rules. */
function letters(src: string): Unit[] {
  const out: Unit[] = [];
  let word = true;
  const push = (s: string, from: number, to: number) => {
    for (const c of s) {
      out.push({ c, from, to, word });
      word = false;
    }
  };
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    const cons = CONSONANTS[ch];
    if (cons) {
      let j = i + 1;
      while (j < src.length && /[\u0951\u0952\u1cda]/.test(src[j]!)) j++;
      const sign = SIGNS[src[j] ?? ""];
      push(cons, i, i + 1);
      if (sign) push(sign, i, j + 1);
      else if (src[j] !== VIRAMA) push("a", i, i + 1);
      if (sign || src[j] === VIRAMA) i = j;
      continue;
    }
    if (VOWELS[ch]) push(VOWELS[ch], i, i + 1);
    else if (/[౦-౯]/.test(ch)) push(String(ch.charCodeAt(0) - 0x0c66), i, i + 1);
    else if (ch === "ం") push("m", i, i + 1);
    else if (ch === "ః") push("h", i, i + 1);
    else if (MARK.test(ch)) {
      // r + ring below (r̥) is the vowel ఋ; every other accent is dropped.
      if (ch === "\u0325" && out.at(-1)?.c === "r") push("i", i - 1, i + 1);
    } else if (/[ఽ'’]/.test(ch)) continue;
    else {
      const base = ch.normalize("NFD")[0]!.toLowerCase();
      if (/[a-z0-9]/.test(base)) {
        push(LATIN[base] ?? base, i, i + 1);
        if (ch.toLowerCase() === "ṛ") push("i", i, i + 1);
      } else word = true;
    }
  }
  return out;
}

/** The spelling rules, applied to both scripts alike. */
function tidy(units: Unit[]): Unit[] {
  const out: Unit[] = [];
  const put = (u: Unit) => {
    const last = out.at(-1);
    // Doubled letters count once (also aspirated pairs: ddh, cch).
    if (last && last.c === u.c && !u.word) last.to = Math.max(last.to, u.to);
    else out.push(u);
  };
  for (let i = 0; i < units.length; i++) {
    const u = { ...units[i]! };
    const next = units[i + 1];
    const joined = next && !next.word ? next.c : "";
    const last = out.at(-1);
    if (u.c === "h" && !u.word && !VOWEL.test(joined)) {
      if (last) last.to = Math.max(last.to, u.to); // namaḥ, brahma: silent here
      continue;
    }
    if (u.c === "h" && !u.word && last && /[kgcjtdpbs]/.test(last.c)) {
      last.to = Math.max(last.to, u.to); // kh, sh, dh...
      continue;
    }
    if ((u.c === "e" || u.c === "o") && joined === u.c) {
      put({ ...u, c: u.c === "e" ? "i" : "u", to: next!.to }); // shree, pooja
      i++;
      continue;
    }
    if (u.c === "o" && joined === "u") u.c = "a"; // gouri = gauri
    if (u.c === "u" && !u.word && last?.c === "r") u.c = "i"; // Krushna = Krishna
    if (u.c === "m" && /[kgcjtdpbs]/.test(joined)) u.c = "n"; // sampurna = saṁpūrṇa
    if (u.c === "g" && joined === "n") u.c = "j"; // yagna = yajña
    put(u);
  }
  return out;
}

export function fold(src: string): Folded {
  const units = tidy(letters(src));
  const starts = new Set<number>();
  units.forEach((u, i) => u.word && starts.add(i));
  return { key: units.map((u) => u.c).join(""), from: units.map((u) => u.from), to: units.map((u) => u.to), starts };
}

/**
 * The query's words, folded. The last word may be half typed: in Telugu its final consonant has
 * no vowel yet (శ on the way to శ్రీ), and in English a trailing m may still become a nasal
 * ("sam" -> sampurna) or an e / o may be doubled ("shre" -> shree), so it gets alternatives.
 */
export function foldQuery(query: string): string[][] {
  const words = query.trim().split(/[^\p{L}\p{M}\p{N}'’\u200c\u200d]+/u).filter(Boolean);
  const out: string[][] = [];
  words.forEach((w, i) => {
    let k = fold(w).key;
    if (!k) return;
    if (i < words.length - 1) return void out.push([k]);
    if (CONSONANTS[w.at(-1)!] && k.length > 1) k = k.slice(0, -1);
    const alt = ({ m: "n", e: "i", o: "u" } as Record<string, string>)[k.at(-1)!];
    out.push(alt && k.length > 1 ? [k, k.slice(0, -1) + alt] : [k]);
  });
  return out;
}

/** "12", "#12" or "౧౨" as digits; null if the query is anything else. */
export function queryNumber(query: string): string | null {
  const s = query.trim().replace(/^(#|no\.?\s*)/i, "").replace(/[౦-౯]/g, (c) => String(c.charCodeAt(0) - 0x0c66));
  return /^\d{1,4}$/.test(s) ? String(Number(s)) : null;
}

/** First letter of each word of a name: "Nārāyaṇa kr̥ṣṇa vāmana" -> "nkv". */
export const initials = (f: Folded): string => [...f.starts].map((i) => f.key[i]).join("");

/** The query read as first letters ("nkv", "n k v", "నకవ"), or null if it can't be that. */
export function queryInitials(query: string): string | null {
  const q = query.trim();
  const letters = [...q.replace(/[\s.]+/g, "")];
  if (letters.length < 2 || letters.length > 8) return null;
  // "sri ram" is words, not initials: with spaces, every part must be a single letter.
  if (/\s/.test(q) && q.split(/[\s.]+/).some((w) => [...w].length > 1)) return null;
  const out = letters.map((c) => (/[a-zA-Z0-9]/.test(c) || CONSONANTS[c] || VOWELS[c] ? (fold(c).key[0] ?? "") : ""));
  return out.every(Boolean) ? out.join("") : null;
}

/** Widens a source range to whole written letters, so a highlight never splits an akshara. */
export function wholeLetters(src: string, from: number, to: number): [number, number] {
  while (from > 0 && (MARK.test(src[from]!) || src[from - 1] === VIRAMA)) from--;
  while (to < src.length && (MARK.test(src[to]!) || src[to - 1] === VIRAMA)) to++;
  return [from, to];
}
