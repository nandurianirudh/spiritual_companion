import { describe, expect, it } from "vitest";
import type { UpacharaItem } from "../api/client";
import { moveFor, waterItems } from "./patra";

describe("moveFor", () => {
  it("5 patras: the tagged vessel to the pratigraha, then rinse", () => {
    expect(moveFor({ source: "padyam", target: "pratigraha" }, 5)).toEqual({ source: "padyam", target: "pratigraha", rinse: true });
  });
  it("abhishekam goes onto the Lord with no rinse", () => {
    expect(moveFor({ source: "snaniyam", target: "lord" }, 5)).toEqual({ source: "snaniyam", target: "lord", rinse: false });
  });
  it("2 patras: always from pooja water, never a rinse", () => {
    expect(moveFor({ source: "arghyam", target: "pratigraha" }, 2)).toEqual({ source: "pooja_jalam", target: "pratigraha", rinse: false });
    expect(moveFor({ source: "snaniyam", target: "lord" }, 2)?.target).toBe("lord");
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
    ] as UpacharaItem[];
    expect(waterItems(items)).toEqual([1, 3]);
  });
});
