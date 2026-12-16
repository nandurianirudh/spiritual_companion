import { describe, expect, it } from "vitest";
import type { UpacharaItem } from "../api/client";
import type { Vessel } from "../api/client";
import { DROP, moveFor, rinseAt, sourcesOf, START, waterItems } from "./patra";

describe("moveFor", () => {
  it("5 patras: the tagged vessel to the pratigraha, then one rinse", () => {
    expect(moveFor({ source: "padyam", target: "pratigraha", times: 2 }, 5)).toEqual({ source: "padyam", target: "pratigraha", rinse: true, times: 2 });
  });
  it("abhishekam goes onto the Lord with no rinse", () => {
    expect(moveFor({ source: "snaniyam", target: "lord", times: 1 }, 5)).toEqual({ source: "snaniyam", target: "lord", rinse: false, times: 1 });
  });
  it("2 patras: always from pooja water, never a rinse", () => {
    expect(moveFor({ source: "achamaniyam", target: "pratigraha", times: 3 }, 2)).toEqual({ source: "pooja_jalam", target: "pratigraha", rinse: false, times: 3 });
    expect(moveFor({ source: "snaniyam", target: "lord", times: 1 }, 2)?.target).toBe("lord");
  });
  it("theertham: every vessel into the pratigraha, no rinse; 2 patras: the pooja water", () => {
    const tag = { source: "all", target: "pratigraha" as const, times: 1 };
    expect(moveFor(tag, 5)).toEqual({ source: "all", target: "pratigraha", rinse: false, times: 1 });
    expect(moveFor(tag, 2)?.source).toBe("pooja_jalam");
  });
  it("no tag, no move", () => {
    expect(moveFor(null, 5)).toBeNull();
  });
});

describe("waterItems", () => {
  it("lists only offerings that move water", () => {
    const items = [
      { type: "offering", lines: ["a"], patra: null },
      { type: "offering", lines: ["b"], patra: { source: "padyam", target: "pratigraha" } },
      { type: "text", text_id: "x" },
      { type: "offering", lines: ["c"], patra: { source: "snaniyam", target: "lord" } },
      { type: "theertham", lines: [], patra: { source: "all", target: "pratigraha" } },
    ] as UpacharaItem[];
    expect(waterItems(items)).toEqual([1, 3, 4]);
  });
});

describe("rinseAt", () => {
  it("rinses once, after the last spoon", () => {
    expect(rinseAt({ source: "achamaniyam", target: "pratigraha", rinse: true, times: 3 })).toBeCloseTo(START + 3 * DROP);
  });
});

describe("sourcesOf", () => {
  const vessels = ["arghyam", "padyam", "pratigraha", "shuddhodakam"].map((id) => ({ id })) as Vessel[];
  it("one vessel for an offering", () => {
    expect(sourcesOf({ source: "padyam", target: "pratigraha", rinse: true, times: 2 }, vessels)).toEqual(["padyam"]);
  });
  it("every vessel but the pratigraha, in order, for the theertham", () => {
    expect(sourcesOf({ source: "all", target: "pratigraha", rinse: false, times: 1 }, vessels)).toEqual(["arghyam", "padyam", "shuddhodakam"]);
  });
});
