import { describe, expect, it } from "vitest";
import type { SearchIndex } from "../api/client";
import { fold, foldQuery, wholeLetters } from "./fold";
import type { Group } from "./groups";
import { buildDocs, excerpt, search } from "./search";

describe("fold", () => {
  it.each([
    ["శ్యామ", ["śyāma", "shyama", "Shyaama", "syama"]],
    ["కృష్ణ", ["kr̥ṣṇa", "kṛṣṇa", "krishna", "Krushna"]],
    ["సంపూర్ణ", ["saṁpūrṇa", "sampurna", "sampoorna"]],
    ["సంకల్పం", ["saṅkalpaṁ", "sankalpam", "samkalpam"]],
    ["యజ్ఞోపవీతం", ["yajñōpavītaṁ", "yajnopavitam", "yagnopaveetam"]],
    ["లక్ష్మీ", ["lakṣmī", "lakshmi", "Laxmi"]],
    ["గోవింద", ["gōvinda", "govinda", "gowinda"]],
    ["శ్రీ", ["śrī", "sri", "shree", "Shri"]],
    ["బ్రహ్మ", ["brahma"]],
    ["పూ॒జా॑", ["pūjā", "pooja", "puja"]],
  ])("%s reads the same in every spelling", (te, spellings) => {
    for (const s of spellings) expect(fold(s).key).toBe(fold(te).key);
  });

  it("treats a half-typed last letter kindly", () => {
    expect(foldQuery("గోవ")).toEqual([["gov"]]);
    expect(foldQuery("shre")).toEqual([["sre", "sri"]]);
    expect(foldQuery("sam")).toEqual([["sam", "san"]]);
    expect(foldQuery("  ! ")).toEqual([]);
  });

  it("never cuts a written Telugu letter in two", () => {
    expect(wholeLetters("శ్యామ", 1, 3)).toEqual([0, 4]);
  });
});

const row = (id: string, title: string) => ({ id, title, tags: [] });
const groups: Group[] = [
  { id: "blocks", rows: [row("patra", "పాత్రల అమరిక"), row("sankalpam", "సంకల్పం")] },
  { id: "vedic", rows: [row("purusha", "పురుష సూక్తము")] },
  { id: "song", rows: [row("hari", "నారాయణహరి గోవిందాయని"), row("shyama", "శ్యామసుందర బాలకృష్ణా")] },
];
const index: SearchIndex = {
  entries: [
    { id: "purusha", titles: { te: "పురుష సూక్తము", en: "Puruṣa sūktam" }, verses: [["హరిః ఓం"], ["సహస్రశీర్షా పురుషః", "సహస్రాక్షః సహస్రపాత్"]] },
    { id: "hari", titles: { te: "నారాయణహరి గోవిందాయని", en: "Nārāyaṇahari gōvindāyani" }, verses: [["నారాయణహరి గోవిందాయని"], ["నామముకంటెను మించిన సాధన"]] },
    { id: "shyama", titles: { te: "శ్యామసుందర బాలకృష్ణా", en: "Śyāmasundara bālakr̥ṣṇā" }, verses: [["శ్యామసుందర బాలకృష్ణా"], ["గోవింద మురళీధర"]] },
  ],
};
const docs = buildDocs(groups, index, { patra: { te: "పాత్రల అమరిక", en: "Vessel setup" }, sankalpam: { te: "సంకల్పం", en: "Sankalpam" } });
const ids = (q: string) => search(docs, q)?.map((h) => h.row.id);

describe("library search", () => {
  it("is off for an empty query", () => {
    expect(ids("")).toBeUndefined();
    expect(ids(" . ")).toBeUndefined();
  });

  it("finds a Telugu title from either script, from the first letters", () => {
    for (const q of ["s", "sh", "shy", "shyama", "శ్యా", "శ్యామ"]) expect(ids(q)).toContain("shyama");
    expect(ids("shyama")![0]).toBe("shyama");
    expect(ids("balakrishna")).toEqual(["shyama"]);
    expect(ids("sundara")).toEqual(["shyama"]);
  });

  it("finds building blocks by their name in the other language", () => {
    expect(ids("vessel")).toEqual(["patra"]);
  });

  it("finds a remembered line and says which verse", () => {
    const [hit] = search(docs, "namamukante")!;
    expect(hit!.row.id).toBe("hari");
    expect(hit!.line).toMatchObject({ verse: 2, text: "నామముకంటెను మించిన సాధన" });
    expect(hit!.line!.marks).toEqual([[0, "నామముకంటె".length]]);
  });

  it("puts title matches above matches inside a text", () => {
    expect(ids("govinda")).toEqual(["hari", "shyama"]);
  });

  it("needs every word, in any order, and allows words split or joined", () => {
    expect(ids("krishna shyama")).toEqual(["shyama"]);
    expect(ids("shyama sundara")).toEqual(["shyama"]);
    expect(ids("purusha suktam")).toEqual(["purusha"]);
    expect(ids("shyama suktam")).toEqual([]);
  });

  it("forgives a typo", () => {
    expect(ids("shama")![0]).toBe("shyama");
    expect(ids("sunkalpam")).toEqual(["sankalpam"]);
    expect(ids("sahasrakhsa")).toEqual(["purusha"]);
    expect(ids("zzzz")).toEqual([]);
  });

  it("still finds titles when the index couldn't be loaded", () => {
    expect(search(buildDocs(groups, null, {}), "shyama")!.map((h) => h.row.id)).toEqual(["shyama"]);
  });

  it("cuts a long line so its match shows", () => {
    const text = "ఒకటి రెండు మూడు నాలుగు ఐదు ఆరు ఏడు";
    const at = text.indexOf("ఏడు");
    const cut = excerpt(text, [[at, at + 3]]);
    expect(cut.text.startsWith("…")).toBe(true);
    expect(cut.text.slice(...cut.marks[0]!)).toBe("ఏడు");
  });
});
