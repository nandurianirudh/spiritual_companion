import { beforeEach, describe, expect, it } from "vitest";
import { getPlace, setPlace } from "./readPlace";

const store = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  },
});

describe("library reading place", () => {
  beforeEach(() => store.clear());

  it("remembers a verse per text, script and length", () => {
    setPlace("purusha_suktam", "te", "long", 3);
    expect(getPlace("purusha_suktam", "te", "long")).toBe(3);
    expect(getPlace("purusha_suktam", "en", "long")).toBe(0);
    expect(getPlace("purusha_suktam", "te", "short")).toBe(0);
    expect(getPlace("sri_suktam", "te", "long")).toBe(0);
  });

  it("forgets the place when set back to the start", () => {
    setPlace("lali", "en", "long", 5);
    setPlace("lali", "en", "long", 0);
    expect(getPlace("lali", "en", "long")).toBe(0);
  });

  it("ignores garbage in storage", () => {
    localStorage.setItem("saarathi.libplace.v1", "not json");
    expect(getPlace("lali", "en", "long")).toBe(0);
    setPlace("lali", "en", "long", 2);
    expect(getPlace("lali", "en", "long")).toBe(2);
  });
});
