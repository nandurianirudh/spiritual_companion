import { describe, expect, it } from "vitest";
import { sampleSankalpam } from "../api/client";
import { SLOTS, segmentSankalpam } from "./highlight";

describe("segmentSankalpam", () => {
  it.each(["te", "en"] as const)("finds all 8 slots in the %s sample and loses no text", (lang) => {
    const { sankalpam, panchangam } = sampleSankalpam(lang);
    const segs = segmentSankalpam(sankalpam, panchangam);
    expect(segs.map((s) => s.text).join("")).toBe(sankalpam);
    expect(segs.filter((s) => s.slot).map((s) => s.slot)).toEqual([...SLOTS]);
  });

  it("skips a value it can't find without dropping text", () => {
    const p = { samvatsara: "A", ayana: "zzz", ritu: "B", masa: "", paksha: "", tithi: "", vara: "", nakshatra: "" };
    const segs = segmentSankalpam("x A y B z", p);
    expect(segs).toEqual([{ text: "x " }, { text: "A", slot: "samvatsara" }, { text: " y " }, { text: "B", slot: "ritu" }, { text: " z" }]);
  });
});
