import { describe, expect, it } from "vitest";
import { SCALES, SIZE_LABELS, parsePrefs } from "./readerPrefs";

describe("parsePrefs text size", () => {
  it("defaults to the normal size", () => {
    expect(parsePrefs(null).size).toBe(1);
    expect(SCALES[1]).toBe(1);
  });
  it("keeps a valid step", () => {
    expect(parsePrefs(JSON.stringify({ size: 3 })).size).toBe(3);
  });
  it("moves the old reader's largest step (4) to the new largest", () => {
    expect(parsePrefs(JSON.stringify({ size: 4 })).size).toBe(SCALES.length - 1);
  });
  it("ignores junk", () => {
    expect(parsePrefs(JSON.stringify({ size: -1 })).size).toBe(1);
    expect(parsePrefs(JSON.stringify({ size: "big" })).size).toBe(1);
  });
  it("has a label per size", () => {
    expect(SIZE_LABELS).toHaveLength(SCALES.length);
  });
});
