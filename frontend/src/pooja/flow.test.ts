import { describe, expect, it } from "vitest";
import type { UpacharaItem } from "../api/client";
import { buildSlots, includedByDefault, runs, sections, selectedTexts } from "./flow";

const offer = (x: string): UpacharaItem => ({ type: "offering", formula: true, lines: [x], text_id: null, title: null, long_only: false });
const text = (id: string, long_only = false): UpacharaItem => ({ type: "text", formula: false, lines: [], text_id: id, title: id, long_only });

describe("pooja flow", () => {
  it("expands the upacharas step into 16 slots after the prep steps", () => {
    const slots = buildSlots(["shuddhi", "achamanam", "pranayamam", "sankalpam", "upacharas"], 16);
    expect(slots).toHaveLength(20);
    expect(sections(slots)).toEqual({ prep: 4, main: 16 });
    expect(slots[4]).toEqual({ kind: "upachara", n: 1 });
  });

  it("leaves flows without upacharas alone", () => {
    expect(sections(buildSlots(["achamanam", "pranayamam", "sankalpam"], 16))).toEqual({ prep: 3, main: 0 });
  });

  it("includes Long-only texts only in Long, unless ticked", () => {
    const items = [text("lali", true), text("purusha_suktam"), text("narayanopanishat", true)].map((item, index) => ({ item, index }));
    expect(includedByDefault(items[0]!.item, "short")).toBe(false);
    expect(selectedTexts(items, "short", {}, "x")).toEqual(["purusha_suktam"]);
    expect(selectedTexts(items, "long", {}, "x")).toEqual(["lali", "purusha_suktam", "narayanopanishat"]);
    expect(selectedTexts(items, "short", { 0: true, 1: false }, "x")).toEqual(["lali"]);
  });

  it("resolves the ashtottaram slot to the user's pick", () => {
    const item: UpacharaItem = { type: "ashtottaram", formula: false, lines: [], text_id: null, title: "A", long_only: true };
    expect(selectedTexts([{ item, index: 0 }], "long", {}, "goda_ashtottaram")).toEqual(["goda_ashtottaram"]);
    expect(selectedTexts([{ item, index: 0 }], "short", {}, "goda_ashtottaram")).toEqual([]);
  });

  it("groups consecutive texts into one recitation run", () => {
    const r = runs([offer("a"), text("t1"), text("t2"), offer("b"), text("t3")]);
    const theertham: UpacharaItem = { type: "theertham", formula: false, lines: [], text_id: null, title: null, long_only: true };
    expect(runs([text("s"), theertham, text("v")]).map((x) => x.kind)).toEqual(["texts", "theertham", "texts"]);
    expect(r.map((x) => x.kind)).toEqual(["offering", "texts", "offering", "texts"]);
    expect(r[1]!.kind === "texts" && r[1]!.items.map((i) => i.index)).toEqual([1, 2]);
  });
});

describe("formula and line glue", () => {
  it("prints the formula everywhere in Long, only at the start and on the last card in Short", async () => {
    const { showFormula } = await import("./flow");
    expect(showFormula("long", 5, 16, 1)).toBe(true);
    expect(showFormula("short", 1, 16, 0)).toBe(true);
    expect(showFormula("short", 1, 16, 1)).toBe(false);
    expect(showFormula("short", 7, 16, 0)).toBe(false);
    expect(showFormula("short", 16, 16, 1)).toBe(true);
  });

  it("glues dandas to the previous word", async () => {
    const { glue } = await import("./flow");
    expect(glue("సమర్పయామి ॥")).toBe("సమర్పయామి ॥");
    expect(glue("namaḥ |")).toBe("namaḥ |");
    expect(glue("a । b ॥")).toBe("a । b ॥");
    expect(glue("కృష్ణా ! – కృష్ణా !")).toBe("కృష్ణా\u00a0! – కృష్ణా\u00a0!");
  });
});

describe("dharana slots", () => {
  it("expands yajnopavita per thread, then removing the old one", () => {
    const slots = buildSlots(["achamanam", "pranayamam", "sankalpam", "yajnopavita"], 0, 2);
    expect(slots.map((s) => (s.kind === "step" ? `${s.step}${s.thread ?? ""}` : s.kind === "upachara" ? s.n : s.step.id))).toEqual([
      "achamanam", "pranayamam", "sankalpam",
      "dharana1", "achamanam1", "gayatri1",
      "dharana2", "achamanam2", "gayatri2",
      "remove_old",
    ]);
    expect(sections(slots)).toEqual({ prep: 3, main: 7 });
  });
});
